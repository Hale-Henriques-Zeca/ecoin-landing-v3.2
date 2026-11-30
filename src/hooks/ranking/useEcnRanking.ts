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
  EcGasBotFilter,
  TimeWindowKey,
  RankingEntry,
  RewardAssetSymbol,
  TIME_WINDOWS,
  shortenWallet,
  computeVipTier,
} from "@/components/ranking/rankingTypes";

const PAGE_LIMIT = 100n;
const ZERO_ADDRESS = "0x0000000000000000000000000000000000000000";

const DEFAULT_STABLE_STAKING = "0x3Afa8F637DAEEd848693D7D5Ad95E9D432FF1CfA";
const DEFAULT_ECOIN_STAKING = "0x230E9c141521D4Ca3ccBEf35D0D91Da96d9B23d9";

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

async function fetchAllAddressesPaginated(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  publicClient: any,
  contractAddress: `0x${string}`,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  abi: any,
  functionName: "getStakers" | "getReferrers" | "getBuyers"
): Promise<`0x${string}`[]> {
  const all: `0x${string}`[] = [];
  let offset = 0n;
  const step = 200n;

  for (let page = 0; page < 15; page++) {
    const batch = (await publicClient
      .readContract({
        address: contractAddress,
        abi,
        functionName,
        args: [offset, step],
      })
      .catch(() => [])) as `0x${string}`[];

    if (!batch || batch.length === 0) break;
    all.push(...batch);
    if (BigInt(batch.length) < step) break;
    offset += step;
  }

  return all;
}

export function useEcnRanking(params: {
  mainTab: MainRankingTab;
  traderMode: TraderSubMode;
  referralMode: ReferralSubMode;
  poolFilter: PoolFilter;
  ecGasBotFilter?: EcGasBotFilter;
  timeWindow: TimeWindowKey;
}) {
  const {
    mainTab,
    traderMode,
    referralMode,
    poolFilter,
    ecGasBotFilter = "ALL",
    timeWindow,
  } = params;
  const publicClient = usePublicClient({ chainId: bsc.id });

  const [entries, setEntries] = useState<RankingEntry[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const fetchOnChainRanking = useCallback(async () => {
    if (mainTab === "liveClaims" || mainTab === "pending") {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const registry = CONTRACTS as Record<string, string | undefined>;
      const stableStakingAddr = (registry.MINING_STAKING ||
        DEFAULT_STABLE_STAKING) as `0x${string}`;
      const ecoinStakingAddr = (registry.eCoin_Mining_Staking_eCoin ||
        DEFAULT_ECOIN_STAKING) as `0x${string}`;
      const referralAddr = (registry.UNIFIED_REFERRAL ??
        registry.REFERRAL) as `0x${string}` | undefined;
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
        const referrers = await fetchAllAddressesPaginated(
          publicClient,
          referralAddr,
          enumerableReferralAbi,
          "getReferrers"
        );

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

      /* ================= ABA 3: ECGAS POWER & VIP (BOT ECOIN VS BOT STABLES USDT/E-USD) ================= */
      if (mainTab === "ecGas") {
        const [
          stableBuyers,
          ecoinBuyers,
          stableStakers,
          ecoinStakers,
        ] = await Promise.all([
          gasStableAddr
            ? fetchAllAddressesPaginated(
                publicClient,
                gasStableAddr,
                enumerableGasSaleAbi,
                "getBuyers"
              )
            : Promise.resolve([]),
          gasECoinAddr
            ? fetchAllAddressesPaginated(
                publicClient,
                gasECoinAddr,
                enumerableGasSaleAbi,
                "getBuyers"
              )
            : Promise.resolve([]),
          fetchAllAddressesPaginated(
            publicClient,
            stableStakingAddr,
            enumerableStakingAbi,
            "getStakers"
          ),
          fetchAllAddressesPaginated(
            publicClient,
            ecoinStakingAddr,
            enumerableECoinStakingAbi,
            "getStakers"
          ),
        ]);

        const addressMap = new Map<string, `0x${string}`>();
        for (const raw of [
          ...stableBuyers,
          ...ecoinBuyers,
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

        // Compras diretas nos contratos ecGasSale (USDT/E-USD e eCoin)
        const gasContracts = [gasStableAddr, gasECoinAddr].filter(
          (a): a is `0x${string}` => Boolean(a)
        );

        const purchaseMap = new Map<
          string,
          {
            totalPeriodAmount: number;
            stableCapAdded: number;
            ecoinCapAdded: number;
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
            let stableCapAdded = 0;
            let ecoinCapAdded = 0;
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
              const isECoinSaleContract =
                gasECoinAddr &&
                gasContracts[c].toLowerCase() === gasECoinAddr.toLowerCase();

              for (const p of items) {
                if (p.timestamp < cutoffSec) break;
                const amt = Number(formatUnits(p.amount, 18));
                const cap = Number(formatUnits(p.capacityAdded, 18));
                totalPeriodAmount += amt;

                const sym = resolveTokenSymbol(p.token);
                if (sym === "eCoin" || isECoinSaleContract) {
                  spentECoin += amt;
                  ecoinCapAdded += cap;
                } else if (sym === "E-USD") {
                  spentEUSD += amt;
                  stableCapAdded += cap;
                } else {
                  spentUSDT += amt;
                  stableCapAdded += cap;
                }
              }
            }

            purchaseMap.set(user.toLowerCase(), {
              totalPeriodAmount,
              stableCapAdded,
              ecoinCapAdded,
              spentUSDT,
              spentEUSD,
              spentECoin,
            });
          });
        }

        // Capacidade e consumo reais separados por pool (Stable Staking vs eCoin Staking)
        const capResults = await publicClient.multicall({
          contracts: uniqueUsers.flatMap((user) => [
            {
              address: stableStakingAddr,
              abi: enumerableStakingAbi,
              functionName: "gasCapacity" as const,
              args: [user] as const,
            },
            {
              address: stableStakingAddr,
              abi: enumerableStakingAbi,
              functionName: "gasConsumed" as const,
              args: [user] as const,
            },
            {
              address: ecoinStakingAddr,
              abi: enumerableECoinStakingAbi,
              functionName: "gasCapacity" as const,
              args: [user] as const,
            },
            {
              address: ecoinStakingAddr,
              abi: enumerableECoinStakingAbi,
              functionName: "gasConsumed" as const,
              args: [user] as const,
            },
          ]),
        });

        const gasList: RankingEntry[] = [];

        uniqueUsers.forEach((user, idx) => {
          const key = user.toLowerCase();
          const pInfo = purchaseMap.get(key) ?? {
            totalPeriodAmount: 0,
            stableCapAdded: 0,
            ecoinCapAdded: 0,
            spentUSDT: 0,
            spentEUSD: 0,
            spentECoin: 0,
          };

          const stCapRaw = capResults[idx * 4]?.result as bigint | undefined;
          const stConRaw = capResults[idx * 4 + 1]?.result as
            | bigint
            | undefined;
          const ecCapRaw = capResults[idx * 4 + 2]?.result as
            | bigint
            | undefined;
          const ecConRaw = capResults[idx * 4 + 3]?.result as
            | bigint
            | undefined;

          const stableCap = Math.max(
            stCapRaw ? Number(formatUnits(stCapRaw, 18)) : 0,
            pInfo.stableCapAdded
          );
          const stableCon = stConRaw ? Number(formatUnits(stConRaw, 18)) : 0;
          const stableRem = Math.max(0, stableCap - stableCon);

          const ecoinCap = Math.max(
            ecCapRaw ? Number(formatUnits(ecCapRaw, 18)) : 0,
            pInfo.ecoinCapAdded
          );
          const ecoinCon = ecConRaw ? Number(formatUnits(ecConRaw, 18)) : 0;
          const ecoinRem = Math.max(0, ecoinCap - ecoinCon);

          // Aplica sub-filtro de Bot (Todos / Bot eCoin / Bot Stables USDT/E-USD)
          const activeCap =
            ecGasBotFilter === "ECOIN_BOT"
              ? ecoinCap
              : ecGasBotFilter === "STABLE_BOT"
              ? stableCap
              : stableCap + ecoinCap;

          const activeCon =
            ecGasBotFilter === "ECOIN_BOT"
              ? ecoinCon
              : ecGasBotFilter === "STABLE_BOT"
              ? stableCon
              : stableCon + ecoinCon;

          const activeRem =
            ecGasBotFilter === "ECOIN_BOT"
              ? ecoinRem
              : ecGasBotFilter === "STABLE_BOT"
              ? stableRem
              : stableRem + ecoinRem;

          if (activeCap <= 0 && pInfo.totalPeriodAmount <= 0) return;

          const dominantGasSymbol: RewardAssetSymbol =
            ecoinCap >= stableCap ? "eCoin" : "USDT";

          gasList.push({
            address: user,
            displayName: shortenWallet(user),
            stakedECoin: activeCap,
            poolSharePercent:
              activeCap > 0 ? (activeRem / activeCap) * 100 : 0,
            liveProfit: activeRem,
            periodGain:
              pInfo.totalPeriodAmount > 0 ? pInfo.totalPeriodAmount : activeCap,
            rewardSymbol: dominantGasSymbol,
            poolType: ecoinCap >= stableCap ? "ECOIN" : "STABLE",
            vipTier: computeVipTier((stableCap + ecoinCap) / 100, "ECN-VIP"),
            gasCapacity: activeCap,
            gasConsumed: activeCon,
            gasRemaining: activeRem,
            gasCapacityECoin: ecoinCap,
            gasRemainingECoin: ecoinRem,
            gasCapacityStable: stableCap,
            gasRemainingStable: stableRem,
            gasSpentUSDT: pInfo.spentUSDT,
            gasSpentEUSD: pInfo.spentEUSD,
            gasSpentECoin: pInfo.spentECoin,
          });
        });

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
        poolFilter === "ALL" || poolFilter === "STABLE"
          ? fetchAllAddressesPaginated(
              publicClient,
              stableStakingAddr,
              enumerableStakingAbi,
              "getStakers"
            )
          : Promise.resolve([]),
        poolFilter === "ALL" || poolFilter === "ECOIN"
          ? fetchAllAddressesPaginated(
              publicClient,
              ecoinStakingAddr,
              enumerableECoinStakingAbi,
              "getStakers"
            )
          : Promise.resolve([]),
        publicClient
          .readContract({
            address: stableStakingAddr,
            abi: enumerableStakingAbi,
            functionName: "totalStaked",
          })
          .catch(() => 0n) as Promise<bigint>,
        publicClient
          .readContract({
            address: ecoinStakingAddr,
            abi: enumerableECoinStakingAbi,
            functionName: "totalStaked",
          })
          .catch(() => 0n) as Promise<bigint>,
      ]);

      const totalStakedStable = Number(formatUnits(totalStakedStableRaw, 18));
      const totalStakedECoin = Number(formatUnits(totalStakedECoinRaw, 18));

      const built: RankingEntry[] = [];

      // Pool Stablecoins (USDT + E-USD simultâneos)
      if (stableStakers.length > 0) {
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
      if (ecoinStakers.length > 0) {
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
  }, [
    publicClient,
    mainTab,
    traderMode,
    referralMode,
    poolFilter,
    ecGasBotFilter,
    timeWindow,
  ]);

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