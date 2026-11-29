"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { usePublicClient, useWatchContractEvent } from "wagmi";
import {
  formatUnits,
  keccak256,
  toBytes,
  getAddress,
  parseAbiItem,
  erc20Abi,
} from "viem";
import { CONTRACTS } from "@/lib/contracts/contracts";
import { edenActivityRegistryAbi } from "@/lib/abis/edenActivityRegistryAbi";

export type ClaimCategory = "all" | "bot_profit" | "airdrop" | "referral";

export interface LiveClaimItem {
  id: string;
  user: `0x${string}`;
  category: Exclude<ClaimCategory, "all">;
  categoryLabel: string;
  poolTag: string;
  activityLabel: string;
  token: `0x${string}`;
  tokenSymbol: string;
  amount: number;
  source: `0x${string}`;
  referenceId: `0x${string}`;
  timestamp: number; // ms
  blockNumber: bigint;
  transactionHash: `0x${string}`;
}

const REGISTRY_ADDRESS = getAddress(
  CONTRACTS.EDEN_ACTIVITY_REGISTRY ||
    "0xE73EB50f5C63bdDf0cfB90Ea5b23733C35816CdA"
);

const COLLECTOR_SOURCES: Record<
  string,
  {
    category: Exclude<ClaimCategory, "all">;
    categoryLabel: string;
    poolTag: string;
  }
> = {
  "0x4ef12ac59a97c4e53c065745676403dac3e0a7d9": {
    category: "bot_profit",
    categoryLabel: "Bot Profit",
    poolTag: "Pool eCoin",
  },
  "0xc27c1973b27f25b364db7fb1950b07dea22b5807": {
    category: "bot_profit",
    categoryLabel: "Bot Profit",
    poolTag: "Pool Stable (USDT/E-USD)",
  },
  "0xef48a38d293ebb7a5adb997567ddc248f73b88a3": {
    category: "airdrop",
    categoryLabel: "Airdrop",
    poolTag: "Airdrop Collector",
  },
  "0xbabc45a43ce7066d0e973e44ff8949486d8c7645": {
    category: "referral",
    categoryLabel: "Referral",
    poolTag: "Comissão 3 Níveis",
  },
};

const CLAIM_ACTIVITY_TYPES: Record<string, string> = {
  [keccak256(toBytes("CLAIM")).toLowerCase()]: "Resgate Bot Profit",
  [keccak256(toBytes("PROFIT")).toLowerCase()]: "Lucro Bot Profit",
  [keccak256(toBytes("AIRDROP_CLAIM")).toLowerCase()]: "Resgate Airdrop",
  [keccak256(toBytes("REFERRAL_CLAIM")).toLowerCase()]: "Resgate Referral",
  [keccak256(toBytes("REFERRAL_COMMISSION_CLAIM")).toLowerCase()]:
    "Resgate Comissão Referral",
};

const CLAIM_TYPE_HASHES = Object.keys(
  CLAIM_ACTIVITY_TYPES
) as `0x${string}`[];

const ACTIVITY_RECORDED_EVENT = parseAbiItem(
  "event ActivityRecorded(address indexed user, bytes32 indexed activityType, address indexed token, uint256 amount, address source, bytes32 referenceId, uint256 timestamp)"
);

const KNOWN_TOKENS: Record<string, { symbol: string; decimals: number }> = {
  "0x0000000000000000000000000000000000000000": { symbol: "BNB", decimals: 18 },
  "0xbb4cdb9cbd36b01bd1cbaebf2de08d9173bc095c": { symbol: "BNB", decimals: 18 },
  "0x55d398326f99059ff775485246999027b3197955": { symbol: "USDT", decimals: 18 },
};

if (CONTRACTS.ECOIN) {
  KNOWN_TOKENS[CONTRACTS.ECOIN.toLowerCase()] = {
    symbol: "eCoin",
    decimals: 18,
  };
}
if ((CONTRACTS as Record<string, string>).EUSD) {
  KNOWN_TOKENS[(CONTRACTS as Record<string, string>).EUSD.toLowerCase()] = {
    symbol: "E-USD",
    decimals: 18,
  };
}

// ~10.000 blocos por chunk para máxima compatibilidade com RPCs públicos da BSC
const CHUNK_SIZE = 10_000n;
const INITIAL_SCAN_SPAN = 180_000n; // ~24h na BSC

export function useLiveClaims() {
  const publicClient = usePublicClient({ chainId: 56 });

  const [claims, setClaims] = useState<LiveClaimItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [lowestScannedBlock, setLowestScannedBlock] = useState<bigint | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const tokenCacheRef = useRef<
    Map<string, { symbol: string; decimals: number }>
  >(new Map(Object.entries(KNOWN_TOKENS)));

  const resolveTokenMeta = useCallback(
    async (
      tokenAddr: `0x${string}`
    ): Promise<{ symbol: string; decimals: number }> => {
      const key = tokenAddr.toLowerCase();
      const cached = tokenCacheRef.current.get(key);
      if (cached) return cached;

      if (!publicClient) return { symbol: "TOKEN", decimals: 18 };

      try {
        const [symbol, decimals] = await Promise.all([
          publicClient.readContract({
            address: tokenAddr,
            abi: erc20Abi,
            functionName: "symbol",
          }),
          publicClient.readContract({
            address: tokenAddr,
            abi: erc20Abi,
            functionName: "decimals",
          }),
        ]);
        const meta = {
          symbol: String(symbol || "TOKEN"),
          decimals: Number(decimals ?? 18),
        };
        tokenCacheRef.current.set(key, meta);
        return meta;
      } catch {
        const fallback = { symbol: "TOKEN", decimals: 18 };
        tokenCacheRef.current.set(key, fallback);
        return fallback;
      }
    },
    [publicClient]
  );

  const scanRange = useCallback(
    async (fromBlock: bigint, toBlock: bigint): Promise<LiveClaimItem[]> => {
      if (!publicClient || fromBlock > toBlock) return [];

      const ranges: Array<{ from: bigint; to: bigint }> = [];
      let cursor = toBlock;
      while (cursor >= fromBlock) {
        const start =
          cursor - CHUNK_SIZE + 1n > fromBlock
            ? cursor - CHUNK_SIZE + 1n
            : fromBlock;
        ranges.push({ from: start, to: cursor });
        if (start === 0n) break;
        cursor = start - 1n;
      }

      const collectedLogs: any[] = [];
      // Executa em ondas paralelas de 4 chunks para não sobrecarregar o RPC
      for (let i = 0; i < ranges.length; i += 4) {
        const wave = ranges.slice(i, i + 4);
        const results = await Promise.all(
          wave.map(async (r) => {
            try {
              return await publicClient.getLogs({
                address: REGISTRY_ADDRESS,
                event: ACTIVITY_RECORDED_EVENT,
                args: {
                  activityType: CLAIM_TYPE_HASHES,
                },
                fromBlock: r.from,
                toBlock: r.to,
              });
            } catch {
              // Subdivide em 2 partes se o RPC rejeitar o range de 10k blocos
              const mid = (r.from + r.to) / 2n;
              const [a, b] = await Promise.all([
                publicClient
                  .getLogs({
                    address: REGISTRY_ADDRESS,
                    event: ACTIVITY_RECORDED_EVENT,
                    args: { activityType: CLAIM_TYPE_HASHES },
                    fromBlock: r.from,
                    toBlock: mid,
                  })
                  .catch(() => []),
                publicClient
                  .getLogs({
                    address: REGISTRY_ADDRESS,
                    event: ACTIVITY_RECORDED_EVENT,
                    args: { activityType: CLAIM_TYPE_HASHES },
                    fromBlock: mid + 1n,
                    toBlock: r.to,
                  })
                  .catch(() => []),
              ]);
              return [...a, ...b];
            }
          })
        );
        for (const list of results) collectedLogs.push(...list);
      }

      const parsedItems: LiveClaimItem[] = [];
      for (const log of collectedLogs) {
        const args = log.args;
        if (!args || !args.user || !args.source || !args.activityType) continue;

        const sourceNorm = String(args.source).toLowerCase();
        const collectorMeta = COLLECTOR_SOURCES[sourceNorm];
        if (!collectorMeta) continue;

        const actHash = String(args.activityType).toLowerCase();
        const activityLabel =
          CLAIM_ACTIVITY_TYPES[actHash] ?? "Resgate no Protocolo";

        const tokenAddr = getAddress(args.token);
        const tokenMeta = await resolveTokenMeta(tokenAddr);
        const amountFormatted = Number(
          formatUnits(args.amount ?? 0n, tokenMeta.decimals)
        );

        const txHash = log.transactionHash as `0x${string}`;
        const logIndex = Number(log.logIndex ?? 0);

        parsedItems.push({
          id: `${txHash}-${logIndex}`,
          user: getAddress(args.user),
          category: collectorMeta.category,
          categoryLabel: collectorMeta.categoryLabel,
          poolTag: collectorMeta.poolTag,
          activityLabel,
          token: tokenAddr,
          tokenSymbol: tokenMeta.symbol,
          amount: amountFormatted,
          source: getAddress(args.source),
          referenceId: args.referenceId as `0x${string}`,
          timestamp: Number(args.timestamp ?? 0n) * 1000,
          blockNumber: log.blockNumber ?? 0n,
          transactionHash: txHash,
        });
      }

      return parsedItems;
    },
    [publicClient, resolveTokenMeta]
  );

  const mergeClaims = useCallback((incoming: LiveClaimItem[]) => {
    if (incoming.length === 0) return;
    setClaims((prev) => {
      const map = new Map<string, LiveClaimItem>();
      for (const item of prev) map.set(item.id, item);
      for (const item of incoming) map.set(item.id, item);
      return Array.from(map.values()).sort((a, b) => b.timestamp - a.timestamp);
    });
  }, []);

  // Carga inicial (~24h recentes)
  const loadInitial = useCallback(async () => {
    if (!publicClient) return;
    setIsLoading(true);
    setError(null);
    try {
      const latest = await publicClient.getBlockNumber();
      const from = latest > INITIAL_SCAN_SPAN ? latest - INITIAL_SCAN_SPAN : 0n;
      const items = await scanRange(from, latest);
      setClaims(items.sort((a, b) => b.timestamp - a.timestamp));
      setLowestScannedBlock(from);
    } catch (err) {
      console.error("Erro ao carregar Live Claims:", err);
      setError("Não foi possível sincronizar os resgates recentes da BSC.");
    } finally {
      setIsLoading(false);
    }
  }, [publicClient, scanRange]);

  useEffect(() => {
    void loadInitial();
  }, [loadInitial]);

  // Carrega blocos anteriores sob demanda (ex.: +180.000 blocos ≈ +24h por clique)
  const loadOlder = useCallback(
    async (blocksToLoad: bigint = 180_000n) => {
      if (
        !publicClient ||
        isLoadingOlder ||
        lowestScannedBlock === null ||
        lowestScannedBlock === 0n
      ) {
        return;
      }

      setIsLoadingOlder(true);
      try {
        const to = lowestScannedBlock - 1n;
        const from = to > blocksToLoad ? to - blocksToLoad : 0n;
        const older = await scanRange(from, to);
        mergeClaims(older);
        setLowestScannedBlock(from);
      } catch (err) {
        console.error("Erro ao carregar histórico anterior de claims:", err);
      } finally {
        setIsLoadingOlder(false);
      }
    },
    [publicClient, isLoadingOlder, lowestScannedBlock, scanRange, mergeClaims]
  );

  // Escuta ao vivo novos eventos ActivityRecorded na BSC Mainnet
  useWatchContractEvent({
    address: REGISTRY_ADDRESS,
    abi: edenActivityRegistryAbi,
    eventName: "ActivityRecorded",
    chainId: 56,
    pollingInterval: 6000,
    onLogs: async (logs) => {
      const liveItems: LiveClaimItem[] = [];
      for (const log of logs) {
        const args = log.args;
        if (!args || !args.user || !args.source || !args.activityType) continue;

        const sourceNorm = String(args.source).toLowerCase();
        const collectorMeta = COLLECTOR_SOURCES[sourceNorm];
        if (!collectorMeta) continue;

        const actHash = String(args.activityType).toLowerCase();
        const activityLabel = CLAIM_ACTIVITY_TYPES[actHash];
        if (!activityLabel) continue;

        const tokenAddr = getAddress(args.token);
        const tokenMeta = await resolveTokenMeta(tokenAddr);
        const txHash = log.transactionHash as `0x${string}`;
        const logIndex = Number(log.logIndex ?? 0);

        liveItems.push({
          id: `${txHash}-${logIndex}`,
          user: getAddress(args.user),
          category: collectorMeta.category,
          categoryLabel: collectorMeta.categoryLabel,
          poolTag: collectorMeta.poolTag,
          activityLabel,
          token: tokenAddr,
          tokenSymbol: tokenMeta.symbol,
          amount: Number(formatUnits(args.amount ?? 0n, tokenMeta.decimals)),
          source: getAddress(args.source),
          referenceId: args.referenceId as `0x${string}`,
          timestamp: Number(args.timestamp ?? 0n) * 1000,
          blockNumber: log.blockNumber ?? 0n,
          transactionHash: txHash,
        });
      }
      mergeClaims(liveItems);
    },
  });

  // Totais agregados por token
  const totalsByToken = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of claims) {
      map[c.tokenSymbol] = (map[c.tokenSymbol] ?? 0) + c.amount;
    }
    return map;
  }, [claims]);

  return {
    claims,
    totalsByToken,
    isLoading,
    isLoadingOlder,
    error,
    hasMoreHistory: lowestScannedBlock !== null && lowestScannedBlock > 0n,
    loadOlder,
    refetch: loadInitial,
  };
}