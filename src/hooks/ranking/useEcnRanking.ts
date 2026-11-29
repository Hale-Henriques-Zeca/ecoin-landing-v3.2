"use client";

import { useState, useEffect, useCallback } from "react";
import { usePublicClient } from "wagmi";
import { bsc } from "wagmi/chains";
import { formatUnits, getAddress } from "viem";
import { CONTRACTS } from "@/lib/contracts/contracts";
import {
  MainRankingTab,
  TraderSubMode,
  ReferralSubMode,
  PoolFilter,
  TimeWindowKey,
  RankingEntry,
  RewardAssetSymbol,
  TIME_WINDOWS,
  shortenWallet,
  computeVipTier,
} from "@/components/ranking/rankingTypes";

const PAGE_LIMIT = 100n;
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

const enumerableStakingAbi = [
  {
    name: "totalStaked",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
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
  {
    name: "gasCapacity",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "gasConsumed",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getUserClaims",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        type: "tuple[]",
        components: [
          { name: "usdtAmount", type: "uint256" },
          { name: "eusdAmount", type: "uint256" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
] as const;

const enumerableECoinStakingAbi = [
  {
    name: "totalStaked",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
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
  {
    name: "gasCapacity",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "gasConsumed",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getUserClaims",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        type: "tuple[]",
        components: [
          { name: "ecoinAmount", type: "uint256" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
] as const;

const enumerableReferralAbi = [
  {
    name: "getReferrers",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ type: "address[]" }],
  },
  {
    name: "getUserReferralRewards",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        type: "tuple[]",
        components: [
          { name: "token", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "source", type: "bytes32" },
          { name: "level", type: "uint8" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    name: "getUserReferralLinks",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        type: "tuple[]",
        components: [
          { name: "invitee", type: "address" },
          { name: "level", type: "uint8" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
] as const;

const enumerableGasSaleAbi = [
  {
    name: "getBuyers",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ type: "address[]" }],
  },
  {
    name: "getUserGasPurchases",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        type: "tuple[]",
        components: [
          { name: "token", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "capacityAdded", type: "uint256" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
] as const;

function resolveTokenSymbol(tokenAddress: string): RewardAssetSymbol {
  const normalized = tokenAddress.toLowerCase();
  if (normalized === ZERO_ADDRESS) return "BNB";

  const registry = CONTRACTS as Record<string, string | undefined>;
  const ecoinAddr = (registry.ECOIN ?? registry.E_COIN)?.toLowerCase();
  const eusdAddr = (
    registry.EUSD ??
    registry.E_USD ??
    registry.EDOLLAR
  )?.toLowerCase();

  if (ecoinAddr && normalized === ecoinAddr) return "eCoin";
  if (eusdAddr && normalized === eusdAddr) return "E-USD";
  return "USDT";
}

export function useEcnRanking(params: {
  mainTab: MainRankingTab;
  traderMode: TraderSubMode;
  referralMode: ReferralSubMode;
  poolFilter: PoolFilter;
  timeWindow: TimeWindowKey;
}) {
  const { mainTab, traderMode, referralMode, poolFilter, timeWindow } = params;
  const publicClient = usePublicClient({ chainId: bsc.id });

  const [entries, setEntries] = useState<RankingEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchOnChainRanking = useCallback(async () => {
    // A aba Live Claims usa seu próprio hook useLiveClaims
    if (mainTab === "liveClaims") {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const registry = CONTRACTS as Record<string, string | undefined>;
      const stableStakingAddr = registry.MINING_STAKING as `0x${string}`;
      const ecoinStakingAddr =
        registry.eCoin_Mining_Staking_eCoin as `0x${string}`;
      const referralAddr = (registry.UNIFIED_REFERRAL ??
        registry.REFERRAL) as `0x${string}`;
      const gasStableAddr = registry.ECGAS_SALE as `0x${string}` | undefined;
      const gasECoinAddr = (registry.ecGas_Sale_eCoin ??
        registry.ECGAS_SALE_ECOIN) as `0x${string}` | undefined;

      if (!publicClient) {
        setEntries([]);
        return;
      }

      const windowObj =
        TIME_WINDOWS.find((w) => w.key === timeWindow) ?? TIME_WINDOWS[0];
      const cutoffSec = BigInt(
        Math.floor(Date.now() / 1000) - windowObj.days * 86_400
      );

      /* ================= ABA 2: REFERÊNCIAS (3 NÍVEIS: L1, L2, L3) ================= */
      if (mainTab === "referrals" && referralAddr) {
        const referrers = (await publicClient
          .readContract({
            address: referralAddr,
            abi: enumerableReferralAbi,
            functionName: "getReferrers",
            args: [0n, 200n],
          })
          .catch(() => [])) as `0x${string}`[];

        if (referrers.length === 0) {
          setEntries([]);
          return;
        }

        const refResults = await publicClient.multicall({
          contracts: referrers.flatMap((user) => [
            {
              address: referralAddr,
              abi: enumerableReferralAbi,
              functionName: "getUserReferralRewards" as const,
              args: [user, 0n, PAGE_LIMIT] as const,
            },
            {
              address: referralAddr,
              abi: enumerableReferralAbi,
              functionName: "getUserReferralLinks" as const,
              args: [user, 0n, PAGE_LIMIT] as const,
            },
          ]),
        });

        const refList: RankingEntry[] = [];

        referrers.forEach((user, idx) => {
          const rewards = (refResults[idx * 2]?.result ?? []) as ReadonlyArray<{
            token: string;
            amount: bigint;
            source: `0x${string}`;
            level: number;
            timestamp: bigint;
          }>;
          const links = (refResults[idx * 2 + 1]?.result ?? []) as ReadonlyArray<{
            invitee: string;
            level: number;
            timestamp: bigint;
          }>;

          let l1Gain = 0;
          let l2Gain = 0;
          let l3Gain = 0;

          const symbolVolume: Record<RewardAssetSymbol, number> = {
            USDT: 0,
            "E-USD": 0,
            eCoin: 0,
            BNB: 0,
          };

          for (const r of rewards) {
            if (r.timestamp < cutoffSec) break;
            const amt = Number(formatUnits(r.amount, 18));

            if (r.level === 1) l1Gain += amt;
            else if (r.level === 2) l2Gain += amt;
            else if (r.level === 3) l3Gain += amt;

            const matchesActiveLevel =
              referralMode === "all" ||
              (referralMode === "level1" && r.level === 1) ||
              (referralMode === "level2" && r.level === 2) ||
              (referralMode === "level3" && r.level === 3);

            if (matchesActiveLevel) {
              const sym = resolveTokenSymbol(r.token);
              symbolVolume[sym] += amt;
            }
          }

          let l1Count = 0;
          let l2Count = 0;
          let l3Count = 0;

          for (const l of links) {
            if (l.timestamp < cutoffSec) break;
            if (l.level === 1) l1Count += 1;
            else if (l.level === 2) l2Count += 1;
            else if (l.level === 3) l3Count += 1;
          }

          const periodGain =
            referralMode === "level1"
              ? l1Gain
              : referralMode === "level2"
              ? l2Gain
              : referralMode === "level3"
              ? l3Gain
              : l1Gain + l2Gain + l3Gain;

          const periodLinks =
            referralMode === "level1"
              ? l1Count
              : referralMode === "level2"
              ? l2Count
              : referralMode === "level3"
              ? l3Count
              : l1Count + l2Count + l3Count;

          const dominantSymbol = (
            Object.entries(symbolVolume) as [RewardAssetSymbol, number][]
          ).reduce(
            (best, current) => (current[1] > best[1] ? current : best),
            ["USDT", 0] as [RewardAssetSymbol, number]
          )[0];

          if (periodGain > 0 || periodLinks > 0) {
            refList.push({
              address: user,
              displayName: shortenWallet(user),
              stakedECoin: 0,
              poolSharePercent: 0,
              liveProfit: 0,
              periodGain,
              rewardSymbol: dominantSymbol,
              poolType: dominantSymbol === "eCoin" ? "ECOIN" : "STABLE",
              vipTier: computeVipTier(periodGain * 10, "R-VIP"),
              tokenBreakdown: symbolVolume,
              directReferralsCount: periodLinks,
              l1Count,
              l2Count,
              l3Count,
              l1Gain,
              l2Gain,
              l3Gain,
            });
          }
        });

        refList.sort(
          (a, b) =>
            b.periodGain - a.periodGain ||
            (b.directReferralsCount ?? 0) - (a.directReferralsCount ?? 0)
        );
        setEntries(refList);
        setLastUpdated(new Date());
        return;
      }

      /* ================= ABA 3: ECGAS POWER & VIP ================= */
      if (mainTab === "ecGas") {
        const gasContracts = [gasStableAddr, gasECoinAddr].filter(
          (a): a is `0x${string}` => Boolean(a)
        );

        // 1) Busca compradores indexados nos contratos ecGasSale + stakers com capacidade ativa nas duas pools
        const [buyerArrays, stableStakers, ecoinStakers] = await Promise.all([
          Promise.all(
            gasContracts.map((addr) =>
              publicClient
                .readContract({
                  address: addr,
                  abi: enumerableGasSaleAbi,
                  functionName: "getBuyers",
                  args: [0n, 200n],
                })
                .catch(() => [] as `0x${string}`[])
            )
          ),
          stableStakingAddr
            ? (publicClient
                .readContract({
                  address: stableStakingAddr,
                  abi: enumerableStakingAbi,
                  functionName: "getStakers",
                  args: [0n, 200n],
                })
                .catch(() => []) as Promise<`0x${string}`[]>)
            : Promise.resolve([]),
          ecoinStakingAddr
            ? (publicClient
                .readContract({
                  address: ecoinStakingAddr,
                  abi: enumerableECoinStakingAbi,
                  functionName: "getStakers",
                  args: [0n, 200n],
                })
                .catch(() => []) as Promise<`0x${string}`[]>)
            : Promise.resolve([]),
        ]);

        const addressMap = new Map<string, `0x${string}`>();
        for (const raw of [
          ...buyerArrays.flat(),
          ...stableStakers,
          ...ecoinStakers,
        ]) {
          try {
            const norm = getAddress(raw);
            if (norm !== ZERO_ADDRESS) {
              addressMap.set(norm.toLowerCase(), norm);
            }
          } catch {
            // ignora endereço inválido
          }
        }

        const uniqueUsers = Array.from(addressMap.values());
        if (uniqueUsers.length === 0) {
          setEntries([]);
          return;
        }

        // 2) Consulta compras diretas nos contratos ecGasSale (se houver)
        const purchaseMap = new Map<
          string,
          {
            totalPeriodAmount: number;
            totalCapacityAdded: number;
            spentUSDT: number;
            spentEUSD: number;
            spentECoin: number;
          }
        >();

        if (gasContracts.length > 0) {
          const purchaseResults = await publicClient.multicall({
            contracts: uniqueUsers.flatMap((user) =>
              gasContracts.map((addr) => ({
                address: addr,
                abi: enumerableGasSaleAbi,
                functionName: "getUserGasPurchases" as const,
                args: [user, 0n, PAGE_LIMIT] as const,
              }))
            ),
          });

          const stride = gasContracts.length;
          uniqueUsers.forEach((user, idx) => {
            let totalPeriodAmount = 0;
            let totalCapacityAdded = 0;
            let spentUSDT = 0;
            let spentEUSD = 0;
            let spentECoin = 0;

            for (let c = 0; c < stride; c++) {
              const items = (purchaseResults[idx * stride + c]?.result ??
                []) as ReadonlyArray<{
                token: string;
                amount: bigint;
                capacityAdded: bigint;
                timestamp: bigint;
              }>;
              for (const p of items) {
                if (p.timestamp < cutoffSec) break;
                const amt = Number(formatUnits(p.amount, 18));
                const cap = Number(formatUnits(p.capacityAdded, 18));
                totalPeriodAmount += amt;
                totalCapacityAdded += cap;

                const sym = resolveTokenSymbol(p.token);
                if (sym === "USDT") spentUSDT += amt;
                else if (sym === "E-USD") spentEUSD += amt;
                else if (sym === "eCoin") spentECoin += amt;
              }
            }

            purchaseMap.set(user.toLowerCase(), {
              totalPeriodAmount,
              totalCapacityAdded,
              spentUSDT,
              spentEUSD,
              spentECoin,
            });
          });
        }

        // 3) Consulta gasCapacity e gasConsumed reais nas duas pools de Staking
        const stakingGasContracts = [stableStakingAddr, ecoinStakingAddr].filter(
          (a): a is `0x${string}` => Boolean(a)
        );

        const capacityMap = new Map<
          string,
          { capacity: number; consumed: number }
        >();

        if (stakingGasContracts.length > 0) {
          const capResults = await publicClient.multicall({
            contracts: uniqueUsers.flatMap((user) =>
              stakingGasContracts.flatMap((addr) => [
                {
                  address: addr,
                  abi: enumerableStakingAbi,
                  functionName: "gasCapacity" as const,
                  args: [user] as const,
                },
                {
                  address: addr,
                  abi: enumerableStakingAbi,
                  functionName: "gasConsumed" as const,
                  args: [user] as const,
                },
              ])
            ),
          });

          const step = stakingGasContracts.length * 2;
          uniqueUsers.forEach((user, idx) => {
            let capacity = 0;
            let consumed = 0;
            for (let s = 0; s < stakingGasContracts.length; s++) {
              const capRaw = capResults[idx * step + s * 2]?.result as
                | bigint
                | undefined;
              const conRaw = capResults[idx * step + s * 2 + 1]?.result as
                | bigint
                | undefined;
              if (capRaw) capacity += Number(formatUnits(capRaw, 18));
              if (conRaw) consumed += Number(formatUnits(conRaw, 18));
            }
            capacityMap.set(user.toLowerCase(), { capacity, consumed });
          });
        }

        const gasList: RankingEntry[] = [];

        for (const user of uniqueUsers) {
          const key = user.toLowerCase();
          const pInfo = purchaseMap.get(key) ?? {
            totalPeriodAmount: 0,
            totalCapacityAdded: 0,
            spentUSDT: 0,
            spentEUSD: 0,
            spentECoin: 0,
          };
          const cInfo = capacityMap.get(key) ?? { capacity: 0, consumed: 0 };

          const effectiveCapacity = Math.max(
            cInfo.capacity,
            pInfo.totalCapacityAdded
          );
          const remaining = Math.max(0, effectiveCapacity - cInfo.consumed);

          if (effectiveCapacity <= 0 && pInfo.totalPeriodAmount <= 0) continue;

          const dominantGasSymbol: RewardAssetSymbol =
            pInfo.spentECoin > pInfo.spentUSDT + pInfo.spentEUSD
              ? "eCoin"
              : pInfo.spentEUSD > pInfo.spentUSDT
              ? "E-USD"
              : "USDT";

          gasList.push({
            address: user,
            displayName: shortenWallet(user),
            stakedECoin: effectiveCapacity,
            poolSharePercent:
              effectiveCapacity > 0
                ? (remaining / effectiveCapacity) * 100
                : 0,
            liveProfit: remaining,
            periodGain:
              pInfo.totalPeriodAmount > 0
                ? pInfo.totalPeriodAmount
                : effectiveCapacity,
            rewardSymbol:
              pInfo.totalPeriodAmount > 0 ? dominantGasSymbol : "eCoin",
            poolType: dominantGasSymbol === "eCoin" ? "ECOIN" : "STABLE",
            vipTier: computeVipTier(effectiveCapacity / 100, "ECN-VIP"),
            gasCapacity: effectiveCapacity,
            gasConsumed: cInfo.consumed,
            gasRemaining: remaining,
            gasSpentUSDT: pInfo.spentUSDT,
            gasSpentEUSD: pInfo.spentEUSD,
            gasSpentECoin: pInfo.spentECoin,
          });
        }

        gasList.sort(
          (a, b) =>
            (b.gasCapacity ?? b.periodGain) - (a.gasCapacity ?? a.periodGain)
        );
        setEntries(gasList);
        setLastUpdated(new Date());
        return;
      }

      /* ================= ABA 1: ECNTRADER (STAKING POOLS: ECOIN + USDT + E-USD) ================= */
      const [
        stableStakers,
        ecoinStakers,
        totalStakedStableRaw,
        totalStakedECoinRaw,
      ] = await Promise.all([
        (poolFilter === "ALL" || poolFilter === "STABLE") && stableStakingAddr
          ? (publicClient
              .readContract({
                address: stableStakingAddr,
                abi: enumerableStakingAbi,
                functionName: "getStakers",
                args: [0n, 200n],
              })
              .catch(() => []) as Promise<`0x${string}`[]>)
          : Promise.resolve([]),
        (poolFilter === "ALL" || poolFilter === "ECOIN") && ecoinStakingAddr
          ? (publicClient
              .readContract({
                address: ecoinStakingAddr,
                abi: enumerableECoinStakingAbi,
                functionName: "getStakers",
                args: [0n, 200n],
              })
              .catch(() => []) as Promise<`0x${string}`[]>)
          : Promise.resolve([]),
        stableStakingAddr
          ? (publicClient
              .readContract({
                address: stableStakingAddr,
                abi: enumerableStakingAbi,
                functionName: "totalStaked",
              })
              .catch(() => 0n) as Promise<bigint>)
          : Promise.resolve(0n),
        ecoinStakingAddr
          ? (publicClient
              .readContract({
                address: ecoinStakingAddr,
                abi: enumerableECoinStakingAbi,
                functionName: "totalStaked",
              })
              .catch(() => 0n) as Promise<bigint>)
          : Promise.resolve(0n),
      ]);

      const totalStakedStable = Number(formatUnits(totalStakedStableRaw, 18));
      const totalStakedECoin = Number(formatUnits(totalStakedECoinRaw, 18));

      const built: RankingEntry[] = [];

      // Pool Stablecoins (USDT + E-USD simultâneos)
      if (stableStakers.length > 0 && stableStakingAddr) {
        const stableRes = await publicClient.multicall({
          contracts: stableStakers.flatMap((user) => [
            {
              address: stableStakingAddr,
              abi: enumerableStakingAbi,
              functionName: "users" as const,
              args: [user] as const,
            },
            {
              address: stableStakingAddr,
              abi: enumerableStakingAbi,
              functionName: "preview" as const,
              args: [user] as const,
            },
            {
              address: stableStakingAddr,
              abi: enumerableStakingAbi,
              functionName: "getUserClaims" as const,
              args: [user, 0n, PAGE_LIMIT] as const,
            },
          ]),
        });

        stableStakers.forEach((user, idx) => {
          const uData = stableRes[idx * 3]?.result as
            | readonly [bigint, bigint, bigint, bigint, bigint]
            | undefined;
          const pData = stableRes[idx * 3 + 1]?.result as
            | readonly [bigint, bigint, bigint, bigint, bigint, boolean]
            | undefined;
          const claims = (stableRes[idx * 3 + 2]?.result ?? []) as ReadonlyArray<{
            usdtAmount: bigint;
            eusdAmount: bigint;
            timestamp: bigint;
          }>;

          const staked = uData ? Number(formatUnits(uData[0], 18)) : 0;
          const liveUSDT = pData ? Number(formatUnits(pData[0], 18)) : 0;
          const liveEUSD = pData ? Number(formatUnits(pData[1], 18)) : 0;
          const liveProfit = liveUSDT + liveEUSD;

          let claimedUSDT = 0;
          let claimedEUSD = 0;
          for (const c of claims) {
            if (c.timestamp < cutoffSec) break;
            claimedUSDT += Number(formatUnits(c.usdtAmount, 18));
            claimedEUSD += Number(formatUnits(c.eusdAmount, 18));
          }

          const periodUSDT = claimedUSDT + liveUSDT;
          const periodEUSD = claimedEUSD + liveEUSD;

          built.push({
            address: user,
            displayName: shortenWallet(user),
            stakedECoin: staked,
            poolSharePercent:
              totalStakedStable > 0 ? (staked / totalStakedStable) * 100 : 0,
            liveProfit,
            periodGain: periodUSDT + periodEUSD,
            rewardSymbol: "USDT",
            poolType: "STABLE",
            vipTier: computeVipTier(staked, "ECN-VIP"),
            liveUSDT,
            liveEUSD,
            periodUSDT,
            periodEUSD,
          });
        });
      }

      // Pool eCoin
      if (ecoinStakers.length > 0 && ecoinStakingAddr) {
        const ecoinRes = await publicClient.multicall({
          contracts: ecoinStakers.flatMap((user) => [
            {
              address: ecoinStakingAddr,
              abi: enumerableECoinStakingAbi,
              functionName: "users" as const,
              args: [user] as const,
            },
            {
              address: ecoinStakingAddr,
              abi: enumerableECoinStakingAbi,
              functionName: "preview" as const,
              args: [user] as const,
            },
            {
              address: ecoinStakingAddr,
              abi: enumerableECoinStakingAbi,
              functionName: "getUserClaims" as const,
              args: [user, 0n, PAGE_LIMIT] as const,
            },
          ]),
        });

        ecoinStakers.forEach((user, idx) => {
          const uData = ecoinRes[idx * 3]?.result as
            | readonly [bigint, bigint, bigint]
            | undefined;
          const pData = ecoinRes[idx * 3 + 1]?.result as
            | readonly [bigint, bigint, bigint, bigint, boolean]
            | undefined;
          const claims = (ecoinRes[idx * 3 + 2]?.result ?? []) as ReadonlyArray<{
            ecoinAmount: bigint;
            timestamp: bigint;
          }>;

          const staked = uData ? Number(formatUnits(uData[0], 18)) : 0;
          const liveProfit = pData ? Number(formatUnits(pData[0], 18)) : 0;

          let periodClaimed = 0;
          for (const c of claims) {
            if (c.timestamp < cutoffSec) break;
            periodClaimed += Number(formatUnits(c.ecoinAmount, 18));
          }

          built.push({
            address: user,
            displayName: shortenWallet(user),
            stakedECoin: staked,
            poolSharePercent:
              totalStakedECoin > 0 ? (staked / totalStakedECoin) * 100 : 0,
            liveProfit,
            periodGain: periodClaimed + liveProfit,
            rewardSymbol: "eCoin",
            poolType: "ECOIN",
            vipTier: computeVipTier(staked, "ECN-VIP"),
          });
        });
      }

      let sorted = [...built];
      if (traderMode === "topMargin") {
        sorted = sorted
          .filter((i) => i.stakedECoin > 0)
          .sort((a, b) => b.stakedECoin - a.stakedECoin);
      } else if (traderMode === "liveProfit") {
        sorted = sorted
          .filter((i) => i.liveProfit > 0.0001)
          .sort((a, b) => b.liveProfit - a.liveProfit);
      } else {
        sorted = sorted
          .filter((i) => i.periodGain > 0 || i.stakedECoin > 0)
          .sort((a, b) => b.periodGain - a.periodGain);
      }

      setEntries(sorted);
      setLastUpdated(new Date());
    } finally {
      setIsLoading(false);
    }
  }, [publicClient, mainTab, traderMode, referralMode, poolFilter, timeWindow]);

  useEffect(() => {
    void fetchOnChainRanking();
  }, [fetchOnChainRanking]);

  return {
    entries,
    isLoading,
    lastUpdated,
    refetch: fetchOnChainRanking,
  };
}