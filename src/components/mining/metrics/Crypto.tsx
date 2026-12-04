"use client";

import React, { useMemo } from "react";
import {
  TrendingUp,
  Users,
  ShieldCheck,
  Award,
  BadgeCheck,
  Cpu,
} from "lucide-react";
import { useAccount, useReadContract, useReadContracts } from "wagmi";
import { formatUnits } from "viem";
import { CONTRACTS } from "@/lib/contracts/contracts";

// Abis da eCoin
import { eCoinMiningStakingAbi } from "@/lib/abis/eCoinMining/eCoinMiningStakingAbi";
import { eCoinEcGasSaleAbi } from "@/lib/abis/eCoinMining/eCoinEcGasSaleAbi";

// Contexts & Hooks da eCoin
import { useTransactionStateeCoin } from "@/hooks/eCoinMining/useTransactionStateeCoin";
import { useMiningStakingeCoin } from "@/hooks/eCoinMining/useMiningStakingeCoin";
import { useRewardStreamingeCoin } from "@/hooks/eCoinMining/useRewardStreamingeCoin";
import { useOverflowAnalyticseCoin } from "@/hooks/eCoinMining/useOverflowAnalyticseCoin";
import { useMiningFeeCollectoreCoin } from "@/hooks/eCoinMining/useMiningFeeCollectoreCoin";

const gasSaleECoinMetricsAbi = [
  {
    name: "totalGasPurchased",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "totalSealsIssued",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getBuyerCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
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
    name: "totalGasPurchasedByUser",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getUserGasPurchaseCount",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
] as const;

const stakingECoinMetricsAbi = [
  {
    name: "totalClaimedECoin",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "rewardBufferECoin",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    name: "getStakerCount",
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
    name: "sessions",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "", type: "address" },
      { name: "", type: "uint256" },
    ],
    outputs: [
      { name: "startedAt", type: "uint256" },
      { name: "endedAt", type: "uint256" },
      { name: "gasPurchased", type: "uint256" },
      { name: "gasConsumed", type: "uint256" },
      { name: "claimedECoin", type: "uint256" },
      { name: "completed", type: "bool" },
    ],
  },
] as const;

interface StatCardProps {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string; size?: number }>;
  color?: "green" | "blue" | "gold" | "purple" | "cyan" | "amber";
}

function StatCard({ label, value, icon: Icon, color = "gold" }: StatCardProps) {
  const colorMap = {
    green: {
      text: "text-emerald-400",
      bgGlow: "from-emerald-500/10",
      iconBg: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/20",
      hoverBorder: "hover:border-emerald-500/40",
      shadow: "hover:shadow-[0_15px_40px_rgba(16,185,129,0.15)]",
    },
    blue: {
      text: "text-cyan-400",
      bgGlow: "from-cyan-500/10",
      iconBg: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/20",
      hoverBorder: "hover:border-cyan-500/40",
      shadow: "hover:shadow-[0_15px_40px_rgba(6,182,212,0.15)]",
    },
    cyan: {
      text: "text-sky-400",
      bgGlow: "from-sky-500/10",
      iconBg: "from-sky-500/20 to-sky-500/5 border-sky-500/20",
      hoverBorder: "hover:border-sky-500/40",
      shadow: "hover:shadow-[0_15px_40px_rgba(14,165,233,0.15)]",
    },
    gold: {
      text: "text-[#D4AF37]",
      bgGlow: "from-[#D4AF37]/10",
      iconBg: "from-[#D4AF37]/20 to-[#D4AF37]/5 border-[#D4AF37]/20",
      hoverBorder: "hover:border-[#D4AF37]/40",
      shadow: "hover:shadow-[0_15px_40px_rgba(212,175,55,0.15)]",
    },
    amber: {
      text: "text-amber-400",
      bgGlow: "from-amber-500/10",
      iconBg: "from-amber-500/20 to-amber-500/5 border-amber-500/20",
      hoverBorder: "hover:border-amber-500/40",
      shadow: "hover:shadow-[0_15px_40px_rgba(245,158,11,0.15)]",
    },
    purple: {
      text: "text-fuchsia-400",
      bgGlow: "from-fuchsia-500/10",
      iconBg: "from-fuchsia-500/20 to-fuchsia-500/5 border-fuchsia-500/20",
      hoverBorder: "hover:border-fuchsia-500/40",
      shadow: "hover:shadow-[0_15px_40px_rgba(217,70,239,0.15)]",
    },
  };

  const currentTheme = colorMap[color];

  return (
    <div
      className={`relative overflow-hidden rounded-3xl border border-white/10 bg-[#09090b]/60 backdrop-blur-xl p-6 w-full min-h-[160px] transition-all duration-300 hover:-translate-y-1.5 hover:bg-white/[0.04] ${currentTheme.hoverBorder} ${currentTheme.shadow}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${currentTheme.bgGlow} via-transparent to-transparent pointer-events-none`}
      />

      <div className="relative z-10 h-full flex flex-col justify-between text-left">
        <div className="flex items-center justify-between mb-4">
          <div
            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${currentTheme.iconBg} flex items-center justify-center border`}
          >
            <Icon size={20} className={currentTheme.text} />
          </div>
          <div className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </div>
        </div>

        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-white/40 font-bold mb-1">
            {label}
          </p>
          <h2
            className={`text-xl md:text-2xl font-black tracking-tight font-mono ${currentTheme.text}`}
          >
            {value}
          </h2>
        </div>
      </div>
    </div>
  );
}

export default function Crypto() {
  const { address } = useAccount();

  // Hooks e Contexts dedicados à eCoin
  const mining = useMiningStakingeCoin();
  const overflow = useOverflowAnalyticseCoin();
  const streaming = useRewardStreamingeCoin(address);
  const feeCollector = useMiningFeeCollectoreCoin();
  const txState = useTransactionStateeCoin();

  // Leituras diretas dos contratos da eCoin
  const { data: ecoinSaleEnabled } = useReadContract({
    address: CONTRACTS.ecGas_Sale_eCoin,
    abi: eCoinEcGasSaleAbi,
    functionName: "ecoinEnabled",
    chainId: 56,
  });

  const { data: totalStakedRaw } = useReadContract({
    abi: eCoinMiningStakingAbi,
    address: CONTRACTS.eCoin_Mining_Staking_eCoin,
    functionName: "totalStaked",
    chainId: 56,
  });

  const { data: totalStakersRaw } = useReadContract({
    abi: eCoinMiningStakingAbi,
    address: CONTRACTS.eCoin_Mining_Staking_eCoin,
    functionName: "totalStakers",
    chainId: 56,
  });

  const { data: rewardBufferRaw } = useReadContract({
    abi: eCoinMiningStakingAbi,
    address: CONTRACTS.eCoin_Mining_Staking_eCoin,
    functionName: "rewardBufferECoin",
    chainId: 56,
    query: { refetchInterval: 15_000 },
  });

  // 1. Volume Total de Compra de Selos & Total de Selos Emitidos (EcGasSaleECoin)
  const { data: totalGasPurchasedRaw } = useReadContract({
    address: CONTRACTS.ecGas_Sale_eCoin,
    abi: gasSaleECoinMetricsAbi,
    functionName: "totalGasPurchased",
    chainId: 56,
    query: { retry: false, refetchInterval: 15_000 },
  });

  const { data: totalSealsIssuedRaw } = useReadContract({
    address: CONTRACTS.ecGas_Sale_eCoin,
    abi: gasSaleECoinMetricsAbi,
    functionName: "totalSealsIssued",
    chainId: 56,
    query: { retry: false, refetchInterval: 15_000 },
  });

  const { data: buyerCountRaw } = useReadContract({
    address: CONTRACTS.ecGas_Sale_eCoin,
    abi: gasSaleECoinMetricsAbi,
    functionName: "getBuyerCount",
    chainId: 56,
    query: { refetchInterval: 15_000 },
  });

  const buyerCount = buyerCountRaw ? Number(buyerCountRaw) : 0;

  const { data: buyersListRaw } = useReadContract({
    address: CONTRACTS.ecGas_Sale_eCoin,
    abi: gasSaleECoinMetricsAbi,
    functionName: "getBuyers",
    args: [0n, BigInt(Math.min(Math.max(buyerCount, 1), 200))],
    chainId: 56,
    query: { enabled: buyerCount > 0, refetchInterval: 15_000 },
  });

  const buyers = useMemo(
    () => (buyersListRaw as readonly `0x${string}`[] | undefined) ?? [],
    [buyersListRaw]
  );

  const needsGasFallback =
    buyers.length > 0 &&
    (totalGasPurchasedRaw === undefined || totalSealsIssuedRaw === undefined);

  const { data: buyerFallbackReads } = useReadContracts({
    contracts: buyers.flatMap((buyer) => [
      {
        address: CONTRACTS.ecGas_Sale_eCoin,
        abi: gasSaleECoinMetricsAbi,
        functionName: "totalGasPurchasedByUser",
        args: [buyer],
        chainId: 56,
      },
      {
        address: CONTRACTS.ecGas_Sale_eCoin,
        abi: gasSaleECoinMetricsAbi,
        functionName: "getUserGasPurchaseCount",
        args: [buyer],
        chainId: 56,
      },
    ]),
    query: {
      enabled: needsGasFallback,
      refetchInterval: 15_000,
    },
  });

  const { totalVolumePurchasedECoin, totalSealsCount } = useMemo(() => {
    let volumeECoin = 0;
    let seals = 0;

    if (totalGasPurchasedRaw !== undefined) {
      volumeECoin = Number(formatUnits(totalGasPurchasedRaw as bigint, 18));
    }
    if (totalSealsIssuedRaw !== undefined) {
      seals = Number(totalSealsIssuedRaw);
    }

    if (
      (totalGasPurchasedRaw === undefined || totalSealsIssuedRaw === undefined) &&
      buyerFallbackReads &&
      buyerFallbackReads.length > 0
    ) {
      let sumVol = 0n;
      let sumSeals = 0;
      for (let i = 0; i < buyerFallbackReads.length; i += 2) {
        const volRes = buyerFallbackReads[i];
        const countRes = buyerFallbackReads[i + 1];
        if (volRes?.status === "success" && typeof volRes.result === "bigint") {
          sumVol += volRes.result;
        }
        if (
          countRes?.status === "success" &&
          typeof countRes.result === "bigint"
        ) {
          sumSeals += Number(countRes.result);
        }
      }
      if (totalGasPurchasedRaw === undefined) {
        volumeECoin = Number(formatUnits(sumVol, 18));
      }
      if (totalSealsIssuedRaw === undefined) {
        seals = sumSeals;
      }
    }

    return { totalVolumePurchasedECoin: volumeECoin, totalSealsCount: seals };
  }, [totalGasPurchasedRaw, totalSealsIssuedRaw, buyerFallbackReads]);

  // 2. Total Distribuído aos Acionistas (ECoinMiningStakingECoin)
  const { data: totalClaimedECoinRaw } = useReadContract({
    address: CONTRACTS.eCoin_Mining_Staking_eCoin,
    abi: stakingECoinMetricsAbi,
    functionName: "totalClaimedECoin",
    chainId: 56,
    query: { retry: false, refetchInterval: 15_000 },
  });

  const { data: stakerCountRaw } = useReadContract({
    address: CONTRACTS.eCoin_Mining_Staking_eCoin,
    abi: stakingECoinMetricsAbi,
    functionName: "getStakerCount",
    chainId: 56,
    query: { refetchInterval: 15_000 },
  });

  const stakerCount = stakerCountRaw ? Number(stakerCountRaw) : 0;

  const { data: stakersListRaw } = useReadContract({
    address: CONTRACTS.eCoin_Mining_Staking_eCoin,
    abi: stakingECoinMetricsAbi,
    functionName: "getStakers",
    args: [0n, BigInt(Math.min(Math.max(stakerCount, 1), 200))],
    chainId: 56,
    query: {
      enabled: stakerCount > 0 && totalClaimedECoinRaw === undefined,
      refetchInterval: 15_000,
    },
  });

  const stakers = useMemo(
    () => (stakersListRaw as readonly `0x${string}`[] | undefined) ?? [],
    [stakersListRaw]
  );

  const { data: stakerSessionReads } = useReadContracts({
    contracts: stakers.map((staker) => ({
      address: CONTRACTS.eCoin_Mining_Staking_eCoin,
      abi: stakingECoinMetricsAbi,
      functionName: "sessions",
      args: [staker, 0n],
      chainId: 56,
    })),
    query: {
      enabled: stakers.length > 0 && totalClaimedECoinRaw === undefined,
      refetchInterval: 15_000,
    },
  });

  const totalDistributedECoin = useMemo(() => {
    if (totalClaimedECoinRaw !== undefined) {
      return Number(formatUnits(totalClaimedECoinRaw as bigint, 18));
    }

    if (stakerSessionReads && stakerSessionReads.length > 0) {
      let sumWei = 0n;
      for (const entry of stakerSessionReads) {
        if (entry.status === "success" && Array.isArray(entry.result)) {
          const claimedECoin = (entry.result[4] as bigint | undefined) ?? 0n;
          sumWei += claimedECoin;
        }
      }
      return Number(formatUnits(sumWei, 18));
    }

    return 0;
  }, [totalClaimedECoinRaw, stakerSessionReads]);

  // 3. AI Buffer Realized Profit & Staking
  const totalStakedNum =
    mining.total > 0
      ? mining.total
      : totalStakedRaw
      ? Number(formatUnits(totalStakedRaw as bigint, 18))
      : 0;

  const totalStakersNum =
    mining.totalStakers > 0
      ? mining.totalStakers
      : totalStakersRaw
      ? Number(totalStakersRaw)
      : 0;

  const aiBufferRealizedProfitECoin =
    mining.rewardBufferECoin > 0
      ? mining.rewardBufferECoin
      : rewardBufferRaw
      ? Number(formatUnits(rewardBufferRaw as bigint, 18))
      : 0;

  const metrics = [
    {
      label: "Volume Total de Compra de Selos",
      value: `${totalVolumePurchasedECoin.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} eCoin`,
      icon: TrendingUp,
      color: "gold" as const,
    },
    {
      label: "Total de Selos Emitidos",
      value: totalSealsCount.toLocaleString("en-US"),
      icon: BadgeCheck,
      color: "cyan" as const,
    },
    {
      label: "Total Distribuído aos Acionistas",
      value: `${totalDistributedECoin.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} eCoin`,
      icon: Award,
      color: "purple" as const,
    },
    {
      label: "Staking Global",
      value: `${totalStakedNum.toLocaleString("en-US", {
        maximumFractionDigits: 2,
      })} eCoin`,
      icon: ShieldCheck,
      color: "green" as const,
    },
    {
      label: "Shareholders Ativos",
      value: totalStakersNum.toLocaleString("en-US"),
      icon: Users,
      color: "blue" as const,
    },
    {
      label: "AI Buffer Realized Profit",
      value: `${aiBufferRealizedProfitECoin.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })} eCoin`,
      icon: Cpu,
      color: "amber" as const,
    },
  ];

  void overflow;
  void streaming;
  void feeCollector;
  void txState;

  return (
    <div className="max-w-5xl mx-auto border-t border-white/10 pt-8">
      <div className="flex flex-col items-center justify-center gap-2 mb-8">
        <h2 className="text-2xl md:text-3xl font-black text-center tracking-tight">
          📊 Métricas do <span className="text-[#D4AF37]">Ecossistema</span>{" "}
          (Pool eCoin)
        </h2>

        <span
          className={`px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest border ${
            ecoinSaleEnabled
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
              : "bg-amber-500/10 border-amber-500/30 text-amber-400"
          }`}
        >
          {ecoinSaleEnabled
            ? "Pool Nativo eCoin • ecGas 1.3x Ativo"
            : "Pool Nativo eCoin • Sincronizado"}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((item, i) => (
          <StatCard
            key={`crypto-ecosystem-metric-${i}`}
            label={item.label}
            value={item.value}
            icon={item.icon}
            color={item.color}
          />
        ))}
      </div>
    </div>
  );
}