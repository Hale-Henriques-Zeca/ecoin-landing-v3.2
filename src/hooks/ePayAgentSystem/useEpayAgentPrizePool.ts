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
import { epayAgentPrizePoolAbi } from "@/lib/abis/ePayAgentSystem/epayAgentPrizePoolAbi";
import { bsc } from "@/lib/chains";

export type PrizeTokenKey = "USDT" | "EUSD" | "ECOIN" | "BNB";

export interface PrizeTokenConfig {
  key: PrizeTokenKey;
  symbol: string;
  name: string;
  address: `0x${string}`;
  decimals: number;
  icon: string;
  accent: string;
}

export const PRIZE_POOL_ADDRESS = EPAY_HUB_CONTRACTS.EPayAgentPrizePool;

export const PRIZE_TOKENS: PrizeTokenConfig[] = [
  {
    key: "USDT",
    symbol: "USDT",
    name: "Tether USD",
    address: EPAY_TOKENS.USDT,
    decimals: 18,
    icon: "/crypto/usdt2.png",
    accent: "cyan",
  },
  {
    key: "EUSD",
    symbol: "E-USD",
    name: "eDollar Stable",
    address: EPAY_TOKENS.EUSD,
    decimals: 18,
    icon: "/crypto/edollar.png",
    accent: "emerald",
  },
  {
    key: "ECOIN",
    symbol: "ECOIN",
    name: "EdenKingDom Coin",
    address: EPAY_TOKENS.ECOIN,
    decimals: 18,
    icon: "/crypto/ecoin1.png",
    accent: "amber",
  },
  {
    key: "BNB",
    symbol: "BNB",
    name: "BNB Smart Chain",
    address: EPAY_TOKENS.BNB,
    decimals: 18,
    icon: "/crypto/bnb.png",
    accent: "rose",
  },
];

export interface TokenSalaryMetrics {
  config: PrizeTokenConfig;
  pendingRaw: bigint;
  pendingFormatted: number;
  netAfterFeeFormatted: number; // 90% líquido (10% collector)
  userScoreRaw: bigint;
  userScoreFormatted: number;
  totalPoolScoreFormatted: number;
  sharePercent: number;
  poolLiquidityFormatted: number;
  rewardBufferFormatted: number;
  lastStreamTimestamp: number;
  canPingStream: boolean;
  perHourFormatted: number;
  perDayFormatted: number;
  next7dFormatted: number;
  next30dFormatted: number;
  claimHistory: {
    amount: number;
    timestamp: number;
  }[];
}

export function useEpayAgentPrizePool() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: bsc.id });
  const { writeContractAsync } = useWriteContract();

  const [claimingToken, setClaimingToken] = useState<PrizeTokenKey | null>(null);
  const [pingingToken, setPingingToken] = useState<PrizeTokenKey | null>(null);
  const [txError, setTxError] = useState<string | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);

  const isContractConfigured =
    PRIZE_POOL_ADDRESS !== "0x0000000000000000000000000000000000000000";

  const userAddr = (address ||
    "0x0000000000000000000000000000000000000000") as `0x${string}`;

  const contracts = useMemo(() => {
    return PRIZE_TOKENS.flatMap((t) => [
      {
        address: PRIZE_POOL_ADDRESS,
        abi: epayAgentPrizePoolAbi,
        functionName: "pendingPrize" as const,
        args: [userAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: PRIZE_POOL_ADDRESS,
        abi: epayAgentPrizePoolAbi,
        functionName: "leaderInfo" as const,
        args: [userAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: PRIZE_POOL_ADDRESS,
        abi: epayAgentPrizePoolAbi,
        functionName: "tokenPools" as const,
        args: [t.address] as const,
        chainId: bsc.id,
      },
      {
        address: PRIZE_POOL_ADDRESS,
        abi: epayAgentPrizePoolAbi,
        functionName: "leaderShareBP" as const,
        args: [userAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: PRIZE_POOL_ADDRESS,
        abi: epayAgentPrizePoolAbi,
        functionName: "availablePrizeLiquidity" as const,
        args: [t.address] as const,
        chainId: bsc.id,
      },
      {
        address: PRIZE_POOL_ADDRESS,
        abi: epayAgentPrizePoolAbi,
        functionName: "rewardRates" as const,
        args: [userAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: PRIZE_POOL_ADDRESS,
        abi: epayAgentPrizePoolAbi,
        functionName: "projectedRewards" as const,
        args: [userAddr, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: PRIZE_POOL_ADDRESS,
        abi: epayAgentPrizePoolAbi,
        functionName: "getUserClaims" as const,
        args: [userAddr, t.address, 0n, 10n] as const,
        chainId: bsc.id,
      },
    ]);
  }, [userAddr]);

  const { data, isLoading, refetch } = useReadContracts({
    contracts,
    query: {
      enabled: isContractConfigured,
      refetchInterval: 15_000,
    },
  });

  const metricsByToken = useMemo(() => {
    const nowSec = Math.floor(Date.now() / 1000);
    const result = {} as Record<PrizeTokenKey, TokenSalaryMetrics>;

    PRIZE_TOKENS.forEach((tokenCfg, idx) => {
      const base = idx * 8;
      const pendingRaw = (data?.[base]?.result as bigint | undefined) ?? 0n;
      const infoTuple = data?.[base + 1]?.result as
        | readonly [bigint, bigint, bigint]
        | undefined;
      const poolTuple = data?.[base + 2]?.result as
        | readonly [bigint, bigint, bigint, bigint]
        | undefined;
      const shareBp = (data?.[base + 3]?.result as bigint | undefined) ?? 0n;
      const liquidityRaw =
        (data?.[base + 4]?.result as bigint | undefined) ?? 0n;
      const ratesTuple = data?.[base + 5]?.result as
        | readonly [bigint, bigint, bigint, bigint]
        | undefined;
      const projTuple = data?.[base + 6]?.result as
        | readonly [bigint, bigint, bigint]
        | undefined;
      const claimsRaw =
        (data?.[base + 7]?.result as
          | readonly { amount: bigint; timestamp: bigint }[]
          | undefined) ?? [];

      const pendingFormatted = Number(
        formatUnits(pendingRaw, tokenCfg.decimals)
      );
      const userScoreRaw = infoTuple?.[0] ?? 0n;
      const totalPoolScoreRaw = poolTuple?.[0] ?? 0n;
      const rewardBufferRaw = poolTuple?.[2] ?? 0n;
      const lastStreamTimestamp = Number(poolTuple?.[3] ?? 0n);

      result[tokenCfg.key] = {
        config: tokenCfg,
        pendingRaw,
        pendingFormatted,
        netAfterFeeFormatted: pendingFormatted * 0.9,
        userScoreRaw,
        userScoreFormatted: Number(formatUnits(userScoreRaw, 18)),
        totalPoolScoreFormatted: Number(formatUnits(totalPoolScoreRaw, 18)),
        sharePercent: Number(shareBp) / 100,
        poolLiquidityFormatted: Number(
          formatUnits(liquidityRaw, tokenCfg.decimals)
        ),
        rewardBufferFormatted: Number(
          formatUnits(rewardBufferRaw, tokenCfg.decimals)
        ),
        lastStreamTimestamp,
        canPingStream:
          lastStreamTimestamp > 0 && nowSec >= lastStreamTimestamp + 3600,
        perHourFormatted: Number(
          formatUnits(ratesTuple?.[2] ?? 0n, tokenCfg.decimals)
        ),
        perDayFormatted: Number(
          formatUnits(ratesTuple?.[3] ?? 0n, tokenCfg.decimals)
        ),
        next7dFormatted: Number(
          formatUnits(projTuple?.[1] ?? 0n, tokenCfg.decimals)
        ),
        next30dFormatted: Number(
          formatUnits(projTuple?.[2] ?? 0n, tokenCfg.decimals)
        ),
        claimHistory: claimsRaw.map((c) => ({
          amount: Number(formatUnits(c.amount, tokenCfg.decimals)),
          timestamp: Number(c.timestamp),
        })),
      };
    });

    return result;
  }, [data]);

  const claimSalary = useCallback(
    async (tokenKey: PrizeTokenKey) => {
      if (!isConnected || !address) {
        setTxError("Conecte a sua carteira para sacar.");
        return;
      }

      const tokenCfg = PRIZE_TOKENS.find((t) => t.key === tokenKey)!;
      setTxError(null);
      setLastTxHash(null);
      setClaimingToken(tokenKey);

      try {
        const hash = await writeContractAsync({
          address: PRIZE_POOL_ADDRESS,
          abi: epayAgentPrizePoolAbi,
          functionName: "claimPrize",
          args: [tokenCfg.address],
          chainId: bsc.id,
        });

        setLastTxHash(hash);
        if (publicClient) {
          await publicClient.waitForTransactionReceipt({ hash });
        }
        await refetch();
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Erro ao processar saque.";
        setTxError(
          message.includes("User rejected")
            ? "Transação cancelada na carteira."
            : message.slice(0, 140)
        );
      } finally {
        setClaimingToken(null);
      }
    },
    [isConnected, address, writeContractAsync, publicClient, refetch]
  );

  const pingStream = useCallback(
    async (tokenKey: PrizeTokenKey) => {
      if (!isConnected) return;
      const tokenCfg = PRIZE_TOKENS.find((t) => t.key === tokenKey)!;

      setTxError(null);
      setPingingToken(tokenKey);
      try {
        const hash = await writeContractAsync({
          address: PRIZE_POOL_ADDRESS,
          abi: epayAgentPrizePoolAbi,
          functionName: "pingStream",
          args: [tokenCfg.address],
          chainId: bsc.id,
        });
        setLastTxHash(hash);
        if (publicClient) {
          await publicClient.waitForTransactionReceipt({ hash });
        }
        await refetch();
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : "Falha ao atualizar stream.";
        setTxError(message.slice(0, 140));
      } finally {
        setPingingToken(null);
      }
    },
    [isConnected, writeContractAsync, publicClient, refetch]
  );

  return {
    address,
    isConnected,
    isContractConfigured,
    isLoading,
    metricsByToken,
    claimingToken,
    pingingToken,
    txError,
    lastTxHash,
    claimSalary,
    pingStream,
    refetch,
  };
}