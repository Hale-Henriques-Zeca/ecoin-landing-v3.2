"use client";

import { useState, useEffect, useCallback } from "react";
import { usePublicClient } from "wagmi";
import { bsc } from "wagmi/chains";
import { formatUnits, getAddress } from "viem";
import { CONTRACTS } from "@/lib/contracts/contracts";

export const STABLE_STAKING_PROXY = (CONTRACTS.MINING_STAKING ||
  "0x3Afa8F637DAEEd848693D7D5Ad95E9D432FF1CfA") as `0x${string}`;

export const ECOIN_STAKING_PROXY = (CONTRACTS.eCoin_Mining_Staking_eCoin ||
  "0x230E9c141521D4Ca3ccBEf35D0D91Da96d9B23d9") as `0x${string}`;

export interface WalletPendingRow {
  address: `0x${string}`;
  poolType: "STABLE" | "ECOIN";
  poolTitle: string;
  proxyAddress: `0x${string}`;
  stakedECoin: number;
  pendingUSDT: number;
  pendingEUSD: number;
  pendingECoin: number;
  gasRest: number;
  maxCapacity: number;
  willAccumulate: boolean;
}

const stablePendingAbi = [
  {
    name: "getStakers",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ type: "address[]" }],
  },
  {
    name: "users",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [
      { name: "amount", type: "uint256" },
      { name: "rewardDebtUSDT", type: "uint256" },
      { name: "rewardDebtEUSD", type: "uint256" },
      { name: "pendingUSDT", type: "uint256" },
      { name: "pendingEUSD", type: "uint256" },
    ],
  },
  {
    name: "preview",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "userAddr", type: "address" }],
    outputs: [
      { name: "pendingUSDT", type: "uint256" },
      { name: "pendingEUSD", type: "uint256" },
      { name: "remainingCapacity", type: "uint256" },
      { name: "usedCapacity", type: "uint256" },
      { name: "maxCapacity", type: "uint256" },
      { name: "willAccumulate", type: "bool" },
    ],
  },
] as const;

const ecoinPendingAbi = [
  {
    name: "getStakers",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ type: "address[]" }],
  },
  {
    name: "users",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [
      { name: "amount", type: "uint256" },
      { name: "rewardDebtECoin", type: "uint256" },
      { name: "pendingECoin", type: "uint256" },
    ],
  },
  {
    name: "preview",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "userAddr", type: "address" }],
    outputs: [
      { name: "pendingECoin", type: "uint256" },
      { name: "remainingCapacity", type: "uint256" },
      { name: "usedCapacity", type: "uint256" },
      { name: "maxCapacity", type: "uint256" },
      { name: "willAccumulate", type: "bool" },
    ],
  },
] as const;

async function getAllStakers(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  publicClient: any,
  proxy: `0x${string}`,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  abi: any
): Promise<`0x${string}`[]> {
  const result: `0x${string}`[] = [];
  let offset = 0n;
  const limit = 200n;

  for (let i = 0; i < 20; i++) {
    const batch = (await publicClient
      .readContract({
        address: proxy,
        abi,
        functionName: "getStakers",
        args: [offset, limit],
      })
      .catch(() => [])) as `0x${string}`[];

    if (!batch || batch.length === 0) break;
    result.push(...batch);
    if (BigInt(batch.length) < limit) break;
    offset += limit;
  }

  return result;
}

export function usePendingRewards() {
  const publicClient = usePublicClient({ chainId: bsc.id });

  const [rows, setRows] = useState<WalletPendingRow[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPending = useCallback(async () => {
    if (!publicClient) return;
    setIsLoading(true);
    setError(null);

    try {
      const [stableStakers, ecoinStakers] = await Promise.all([
        getAllStakers(publicClient, STABLE_STAKING_PROXY, stablePendingAbi),
        getAllStakers(publicClient, ECOIN_STAKING_PROXY, ecoinPendingAbi),
      ]);

      const collected: WalletPendingRow[] = [];

      // 1. Pool Stable / eDollar (USDT + E-USD)
      if (stableStakers.length > 0) {
        const stableRes = await publicClient.multicall({
          contracts: stableStakers.flatMap((user) => [
            {
              address: STABLE_STAKING_PROXY,
              abi: stablePendingAbi,
              functionName: "users" as const,
              args: [user] as const,
            },
            {
              address: STABLE_STAKING_PROXY,
              abi: stablePendingAbi,
              functionName: "preview" as const,
              args: [user] as const,
            },
          ]),
        });

        stableStakers.forEach((rawAddr, idx) => {
          const user = getAddress(rawAddr);
          const uData = stableRes[idx * 2]?.result as
            | readonly [bigint, bigint, bigint, bigint, bigint]
            | undefined;
          const pData = stableRes[idx * 2 + 1]?.result as
            | readonly [bigint, bigint, bigint, bigint, bigint, boolean]
            | undefined;

          const stakedECoin = uData ? Number(formatUnits(uData[0], 18)) : 0;
          const pendingUSDT = pData
            ? Number(formatUnits(pData[0], 18))
            : uData
            ? Number(formatUnits(uData[3], 18))
            : 0;
          const pendingEUSD = pData
            ? Number(formatUnits(pData[1], 18))
            : uData
            ? Number(formatUnits(uData[4], 18))
            : 0;
          const gasRest = pData ? Number(formatUnits(pData[2], 18)) : 0;
          const maxCapacity = pData ? Number(formatUnits(pData[4], 18)) : 0;
          const willAccumulate = pData ? Boolean(pData[5]) : gasRest > 0;

          collected.push({
            address: user,
            poolType: "STABLE",
            poolTitle: "ECoinMiningStaking (Stable / eDollar)",
            proxyAddress: STABLE_STAKING_PROXY,
            stakedECoin,
            pendingUSDT,
            pendingEUSD,
            pendingECoin: 0,
            gasRest,
            maxCapacity,
            willAccumulate,
          });
        });
      }

      // 2. Pool eCoin
      if (ecoinStakers.length > 0) {
        const ecoinRes = await publicClient.multicall({
          contracts: ecoinStakers.flatMap((user) => [
            {
              address: ECOIN_STAKING_PROXY,
              abi: ecoinPendingAbi,
              functionName: "users" as const,
              args: [user] as const,
            },
            {
              address: ECOIN_STAKING_PROXY,
              abi: ecoinPendingAbi,
              functionName: "preview" as const,
              args: [user] as const,
            },
          ]),
        });

        ecoinStakers.forEach((rawAddr, idx) => {
          const user = getAddress(rawAddr);
          const uData = ecoinRes[idx * 2]?.result as
            | readonly [bigint, bigint, bigint]
            | undefined;
          const pData = ecoinRes[idx * 2 + 1]?.result as
            | readonly [bigint, bigint, bigint, bigint, boolean]
            | undefined;

          const stakedECoin = uData ? Number(formatUnits(uData[0], 18)) : 0;
          const pendingECoin = pData
            ? Number(formatUnits(pData[0], 18))
            : uData
            ? Number(formatUnits(uData[2], 18))
            : 0;
          const gasRest = pData ? Number(formatUnits(pData[1], 18)) : 0;
          const maxCapacity = pData ? Number(formatUnits(pData[3], 18)) : 0;
          const willAccumulate = pData ? Boolean(pData[4]) : gasRest > 0;

          collected.push({
            address: user,
            poolType: "ECOIN",
            poolTitle: "ECoinMiningStakingECoin (Pool eCoin)",
            proxyAddress: ECOIN_STAKING_PROXY,
            stakedECoin,
            pendingUSDT: 0,
            pendingEUSD: 0,
            pendingECoin,
            gasRest,
            maxCapacity,
            willAccumulate,
          });
        });
      }

      setRows(collected);
    } catch (err) {
      console.error("[usePendingRewards] Erro ao consultar on-chain:", err);
      setError("Não foi possível ler os lucros pendentes da BNB Smart Chain.");
    } finally {
      setIsLoading(false);
    }
  }, [publicClient]);

  useEffect(() => {
    void fetchPending();
  }, [fetchPending]);

  return {
    rows,
    isLoading,
    error,
    refetch: fetchPending,
  };
}