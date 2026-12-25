'use client';

import { useReadContracts } from 'wagmi';
import { formatUnits } from 'viem';
import { CONTRACTS } from '@/lib/contracts/contracts';
import { ecosystemBuybackPoolAbi } from '@/lib/abis/buyback/ecosystemBuybackPoolAbi';
import { ecosystemBuybackExecutorAbi } from '@/lib/abis/buyback/ecosystemBuybackExecutorAbi';

export const BUYBACK_POOL_ADDRESS = '0x5E08125462CbD57A6fE8626eFB68718D0Eaaf0EF' as const;
const BSC_USDT = '0x55d398326f99059fF775485246999027B3197955' as const;
const BSC_ECOIN = '0xDf69235019cc416dd5Be75dfc0eDc922aB4b5964' as const;

export interface BuybackTrade {
  tradeType: number; // 0 = BUYBACK, 1 = SELLBACK
  executor: `0x${string}`;
  amountIn: number;
  amountOut: number;
  timestamp: number;
  strategyNote: string;
}

export function useBuybackOnChain(historyLimit = 10) {
  const registry = CONTRACTS as Record<string, `0x${string}` | undefined>;
  const executorAddress = registry.ECOSYSTEM_BUYBACK_EXECUTOR;

  const { data, isLoading, refetch } = useReadContracts({
    contracts: [
      {
        address: BUYBACK_POOL_ADDRESS,
        abi: ecosystemBuybackPoolAbi,
        functionName: 'getPoolStats',
        args: [registry.USDT ?? BSC_USDT],
        chainId: 56,
      },
      {
        address: BUYBACK_POOL_ADDRESS,
        abi: ecosystemBuybackPoolAbi,
        functionName: 'getPoolStats',
        args: [registry.ECOIN ?? BSC_ECOIN],
        chainId: 56,
      },
      ...(executorAddress
        ? [
            {
              address: executorAddress,
              abi: ecosystemBuybackExecutorAbi,
              functionName: 'getExecutorMetrics',
              chainId: 56,
            } as const,
            {
              address: executorAddress,
              abi: ecosystemBuybackExecutorAbi,
              functionName: 'getRecentTrades',
              args: [BigInt(historyLimit)],
              chainId: 56,
            } as const,
          ]
        : []),
    ],
    query: {
      refetchInterval: 15000,
    },
  });

  const usdtStats =
    data?.[0]?.status === 'success' ? data[0].result : undefined;
  const ecoinStats =
    data?.[1]?.status === 'success' ? data[1].result : undefined;
  const metricsRaw =
    executorAddress && data?.[2]?.status === 'success'
      ? data[2].result
      : undefined;
  const tradesRaw =
    executorAddress && data?.[3]?.status === 'success'
      ? data[3].result
      : undefined;

  const usdtBalance = usdtStats ? Number(formatUnits(usdtStats[0], 18)) : 0;
  const usdtTotalIn = usdtStats ? Number(formatUnits(usdtStats[1], 18)) : 0;
  const ecoinBalance = ecoinStats ? Number(formatUnits(ecoinStats[0], 18)) : 0;

  const totalBuybackUSDT = metricsRaw ? Number(formatUnits(metricsRaw[0], 18)) : 0;
  const totalBuybackECoin = metricsRaw ? Number(formatUnits(metricsRaw[1], 18)) : 0;
  const totalSellbackECoin = metricsRaw ? Number(formatUnits(metricsRaw[2], 18)) : 0;
  const totalSellbackUSDT = metricsRaw ? Number(formatUnits(metricsRaw[3], 18)) : 0;
  const maxSlippagePct = metricsRaw ? Number(metricsRaw[6]) / 100 : 0.5;
  const twapMinutes = metricsRaw ? Math.round(Number(metricsRaw[7]) / 60) : 15;
  const flashBotActive = metricsRaw ? Boolean(metricsRaw[8]) : true;
  const twapBotActive = metricsRaw ? Boolean(metricsRaw[9]) : true;
  const tradeCount = metricsRaw ? Number(metricsRaw[10]) : 0;

  const avgBuyPrice =
    totalBuybackECoin > 0 ? totalBuybackUSDT / totalBuybackECoin : 0;

  const trades: BuybackTrade[] = (tradesRaw ?? []).map((t) => ({
    tradeType: Number(t.tradeType),
    executor: t.executor,
    amountIn: Number(formatUnits(t.amountIn, 18)),
    amountOut: Number(formatUnits(t.amountOut, 18)),
    timestamp: Number(t.timestamp),
    strategyNote: t.strategyNote,
  }));

  return {
    isLoading,
    refetch,
    hasExecutor: Boolean(executorAddress),
    usdtBalance,
    usdtTotalIn,
    ecoinBalance,
    totalBuybackUSDT,
    totalBuybackECoin,
    totalSellbackECoin,
    totalSellbackUSDT,
    avgBuyPrice,
    maxSlippagePct,
    twapMinutes,
    flashBotActive,
    twapBotActive,
    tradeCount,
    trades,
  };
}