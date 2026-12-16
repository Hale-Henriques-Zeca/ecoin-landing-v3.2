"use client";

import { useState, useCallback, useMemo } from "react";
import {
  useAccount,
  useReadContracts,
  useWriteContract,
  usePublicClient,
} from "wagmi";
import { formatUnits } from "viem";
import {
  EPAY_HUB_CONTRACTS,
  EPAY_TOKENS,
} from "@/lib/contracts/ePayHubContracts";
import { epayCommissionRegisterAbi } from "@/lib/abis/ePayAgentSystem/epayCommissionRegisterAbi";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import { bsc } from "@/lib/chains";

export type CommissionTokenKey = "USDT" | "EUSD" | "ECOIN" | "BNB";

export interface CommissionTokenConfig {
  key: CommissionTokenKey;
  symbol: string;
  name: string;
  address: `0x${string}`;
  decimals: number;
}

export const COMMISSION_REGISTER_ADDRESS =
  EPAY_HUB_CONTRACTS.EPayCommissionRegister;

export const COMMISSION_TOKENS: CommissionTokenConfig[] = [
  {
    key: "USDT",
    symbol: "USDT",
    name: "Tether USD",
    address: EPAY_TOKENS.USDT,
    decimals: 18,
  },
  {
    key: "EUSD",
    symbol: "E-USD",
    name: "eDollar Stable",
    address: EPAY_TOKENS.EUSD,
    decimals: 18,
  },
  {
    key: "ECOIN",
    symbol: "ECOIN",
    name: "EdenKingDom Coin",
    address: EPAY_TOKENS.ECOIN,
    decimals: 18,
  },
  {
    key: "BNB",
    symbol: "BNB",
    name: "BNB Smart Chain",
    address: EPAY_TOKENS.BNB,
    decimals: 18,
  },
];

export interface TokenCommissionStats {
  config: CommissionTokenConfig;
  pendingRaw: bigint;
  pending: number;
  earned: number;
  claimed: number;
  cashInTotal: number;
  cashOutTotal: number;
  pendingUsd: number;
  earnedUsd: number;
}

export interface CommissionHistoryRow {
  index: number;
  tokenKey: CommissionTokenKey;
  symbol: string;
  amount: number;
  amountUsd: number;
  client: string;
  isDeposit: boolean;
  timestamp: number;
}

export function useEpayCommissionRegister() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: bsc.id });
  const { writeContractAsync } = useWriteContract();

  const {
    ecoinPriceUsd,
    eusdPriceUsd,
    usdtPriceUsd,
    bnbPriceUsd,
    fiatPerUsd,
  } = useEpayLiveRates("MZN");

  const [claimingToken, setClaimingToken] =
    useState<CommissionTokenKey | null>(null);
  const [txError, setTxError] = useState<string | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);

  const isContractConfigured =
    COMMISSION_REGISTER_ADDRESS !==
    "0x0000000000000000000000000000000000000000";

  const agentAddr = (address ||
    "0x0000000000000000000000000000000000000000") as `0x${string}`;

  const pricesUsd: Record<CommissionTokenKey, number> = useMemo(
    () => ({
      USDT: usdtPriceUsd,
      EUSD: eusdPriceUsd,
      ECOIN: ecoinPriceUsd,
      BNB: bnbPriceUsd,
    }),
    [usdtPriceUsd, eusdPriceUsd, ecoinPriceUsd, bnbPriceUsd]
  );

  const contracts = useMemo(() => {
    const perToken = COMMISSION_TOKENS.flatMap((t) => [
      {
        address: COMMISSION_REGISTER_ADDRESS,
        abi: epayCommissionRegisterAbi,
        functionName: "pendingCommissions" as const,
        args: [agentAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: COMMISSION_REGISTER_ADDRESS,
        abi: epayCommissionRegisterAbi,
        functionName: "totalEarnedCommissions" as const,
        args: [agentAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: COMMISSION_REGISTER_ADDRESS,
        abi: epayCommissionRegisterAbi,
        functionName: "totalClaimedCommissions" as const,
        args: [agentAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: COMMISSION_REGISTER_ADDRESS,
        abi: epayCommissionRegisterAbi,
        functionName: "totalCashInCommissions" as const,
        args: [agentAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: COMMISSION_REGISTER_ADDRESS,
        abi: epayCommissionRegisterAbi,
        functionName: "totalCashOutCommissions" as const,
        args: [agentAddr, t.address] as const,
        chainId: bsc.id,
      },
    ]);

    return [
      ...perToken,
      {
        address: COMMISSION_REGISTER_ADDRESS,
        abi: epayCommissionRegisterAbi,
        functionName: "getAgentCommissionHistoryCount" as const,
        args: [agentAddr] as const,
        chainId: bsc.id,
      },
      {
        address: COMMISSION_REGISTER_ADDRESS,
        abi: epayCommissionRegisterAbi,
        functionName: "getAgentCommissionHistory" as const,
        args: [agentAddr, 0n, 100n] as const,
        chainId: bsc.id,
      },
    ];
  }, [agentAddr]);

  const { data, isLoading, refetch } = useReadContracts({
    contracts,
    query: {
      enabled: isContractConfigured && Boolean(address),
      refetchInterval: 15_000,
    },
  });

  const statsByToken = useMemo(() => {
    const out = {} as Record<CommissionTokenKey, TokenCommissionStats>;
    COMMISSION_TOKENS.forEach((cfg, idx) => {
      const base = idx * 5;
      const pendingRaw = (data?.[base]?.result as bigint | undefined) ?? 0n;
      const earnedRaw = (data?.[base + 1]?.result as bigint | undefined) ?? 0n;
      const claimedRaw = (data?.[base + 2]?.result as bigint | undefined) ?? 0n;
      const cashInRaw = (data?.[base + 3]?.result as bigint | undefined) ?? 0n;
      const cashOutRaw = (data?.[base + 4]?.result as bigint | undefined) ?? 0n;

      const pending = Number(formatUnits(pendingRaw, cfg.decimals));
      const earned = Number(formatUnits(earnedRaw, cfg.decimals));
      const claimed = Number(formatUnits(claimedRaw, cfg.decimals));
      const cashInTotal = Number(formatUnits(cashInRaw, cfg.decimals));
      const cashOutTotal = Number(formatUnits(cashOutRaw, cfg.decimals));

      out[cfg.key] = {
        config: cfg,
        pendingRaw,
        pending,
        earned,
        claimed,
        cashInTotal,
        cashOutTotal,
        pendingUsd: pending * pricesUsd[cfg.key],
        earnedUsd: earned * pricesUsd[cfg.key],
      };
    });
    return out;
  }, [data, pricesUsd]);

  const totalHistoryCount = Number(
    (data?.[20]?.result as bigint | undefined) ?? 0n
  );

  const historyRows: CommissionHistoryRow[] = useMemo(() => {
    const rawList =
      (data?.[21]?.result as
        | readonly {
            token: `0x${string}`;
            amount: bigint;
            client: `0x${string}`;
            isDeposit: boolean;
            timestamp: bigint;
          }[]
        | undefined) ?? [];

    return rawList.map((entry, idx) => {
      const found =
        COMMISSION_TOKENS.find(
          (t) => t.address.toLowerCase() === entry.token.toLowerCase()
        ) ?? COMMISSION_TOKENS[3];
      const amount = Number(formatUnits(entry.amount, found.decimals));
      return {
        index: totalHistoryCount - idx,
        tokenKey: found.key,
        symbol: found.symbol,
        amount,
        amountUsd: amount * pricesUsd[found.key],
        client: entry.client,
        isDeposit: entry.isDeposit,
        timestamp: Number(entry.timestamp),
      };
    });
  }, [data, totalHistoryCount, pricesUsd]);

  const aggregates = useMemo(() => {
    const now = new Date();
    const startOfToday =
      new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() /
      1000;
    const sevenDaysAgo = startOfToday - 6 * 86400;
    const thirtyDaysAgo = startOfToday - 29 * 86400;

    let todayUsd = 0;
    let weekUsd = 0;
    let monthUsd = 0;

    const dayLabels = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
    const dailyBuckets: { day: string; usd: number; count: number }[] = [];

    for (let i = 6; i >= 0; i--) {
      const d = new Date((startOfToday - i * 86400) * 1000);
      dailyBuckets.push({
        day: dayLabels[d.getDay()],
        usd: 0,
        count: 0,
      });
    }

    historyRows.forEach((row) => {
      if (row.timestamp >= startOfToday) todayUsd += row.amountUsd;
      if (row.timestamp >= sevenDaysAgo) {
        weekUsd += row.amountUsd;
        const bucketIdx = Math.floor((row.timestamp - sevenDaysAgo) / 86400);
        if (bucketIdx >= 0 && bucketIdx < 7) {
          dailyBuckets[bucketIdx].usd += row.amountUsd;
          dailyBuckets[bucketIdx].count += 1;
        }
      }
      if (row.timestamp >= thirtyDaysAgo) monthUsd += row.amountUsd;
    });

    const lifetimeUsd = COMMISSION_TOKENS.reduce(
      (acc, t) => acc + (statsByToken[t.key]?.earnedUsd ?? 0),
      0
    );

    const pendingTotalUsd = COMMISSION_TOKENS.reduce(
      (acc, t) => acc + (statsByToken[t.key]?.pendingUsd ?? 0),
      0
    );

    const maxBucket = Math.max(...dailyBuckets.map((b) => b.usd), 0.0001);
    const chartSeries = dailyBuckets.map((b) => ({
      day: b.day,
      usd: b.usd,
      heightPercent:
        b.usd > 0 ? Math.max(12, Math.round((b.usd / maxBucket) * 100)) : 6,
    }));

    return {
      todayUsd,
      weekUsd,
      monthUsd,
      lifetimeUsd,
      pendingTotalUsd,
      pendingTotalMzn: pendingTotalUsd * fiatPerUsd,
      lifetimeMzn: lifetimeUsd * fiatPerUsd,
      chartSeries,
    };
  }, [historyRows, statsByToken, fiatPerUsd]);

  const claimCommission = useCallback(
    async (tokenKey: CommissionTokenKey) => {
      if (!isConnected || !address) {
        setTxError("Conecte a sua carteira para sacar comissões.");
        return;
      }

      const tokenCfg = COMMISSION_TOKENS.find((t) => t.key === tokenKey)!;
      setTxError(null);
      setLastTxHash(null);
      setClaimingToken(tokenKey);

      try {
        const hash = await writeContractAsync({
          address: COMMISSION_REGISTER_ADDRESS,
          abi: epayCommissionRegisterAbi,
          functionName: "claimCommission",
          args: [tokenCfg.address],
          chainId: bsc.id,
        });

        setLastTxHash(hash);
        if (publicClient) {
          await publicClient.waitForTransactionReceipt({ hash });
        }
        await refetch();
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : "Erro ao sacar comissão.";
        setTxError(
          msg.includes("User rejected")
            ? "Transação cancelada na carteira."
            : msg.slice(0, 140)
        );
      } finally {
        setClaimingToken(null);
      }
    },
    [isConnected, address, writeContractAsync, publicClient, refetch]
  );

  return {
    address,
    isConnected,
    isContractConfigured,
    isLoading,
    statsByToken,
    historyRows,
    totalHistoryCount,
    aggregates,
    claimingToken,
    txError,
    lastTxHash,
    claimCommission,
    refetch,
  };
}