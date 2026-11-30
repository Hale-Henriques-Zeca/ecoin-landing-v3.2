"use client";

import React from "react";
import { ExternalLink, ShieldCheck, Flame, Users, Zap, Bot } from "lucide-react";
import {
  RankingEntry,
  MainRankingTab,
  TraderSubMode,
  ReferralSubMode,
  getBscScanAddressUrl,
  getElasticPrimaryNumberSize,
  getElasticBadgeNumberSize,
} from "./rankingTypes";

type RankingRowCardProps = {
  rank: number;
  entry: RankingEntry;
  mainTab: MainRankingTab;
  traderMode: TraderSubMode;
  referralMode?: ReferralSubMode;
  isCurrentUser?: boolean;
};

function RankMedal({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <div className="w-7 h-7 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-[#F9D13E] via-[#D4AF37] to-amber-700 text-black font-black text-xs sm:text-sm shadow-lg shadow-[#D4AF37]/30 border border-[#F9D13E]">
        1
      </div>
    );
  }
  if (rank === 2) {
    return (
      <div className="w-7 h-7 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-slate-200 via-slate-400 to-slate-600 text-black font-black text-xs sm:text-sm shadow-md border border-white/60">
        2
      </div>
    );
  }
  if (rank === 3) {
    return (
      <div className="w-7 h-7 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 via-orange-600 to-amber-900 text-white font-black text-xs sm:text-sm shadow-md border border-amber-400/50">
        3
      </div>
    );
  }
  return (
    <div className="w-7 h-7 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center text-white/60 font-mono font-bold text-xs sm:text-sm">
      {rank}
    </div>
  );
}

export function RankingRowCard({
  rank,
  entry,
  mainTab,
  traderMode,
  referralMode = "all",
  isCurrentUser,
}: RankingRowCardProps) {
  const bscScanUrl = getBscScanAddressUrl(entry.address, entry.lastTxHash);
  const isStablePool = entry.poolType === "STABLE";

  const primaryMetric = (() => {
    if (mainTab === "ecnTrader" && traderMode === "topMargin") {
      return {
        prefix: "",
        value: entry.stakedECoin.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        symbol: "eCoin",
        colorClass: "text-[#F9D13E]",
      };
    }
    if (mainTab === "ecnTrader" && traderMode === "liveProfit") {
      if (isStablePool) {
        return {
          prefix: "+$",
          value: entry.liveProfit.toLocaleString("en-US", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 4,
          }),
          symbol: "Stables",
          colorClass: "text-emerald-400",
        };
      }
      return {
        prefix: "+",
        value: entry.liveProfit.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 4,
        }),
        symbol: entry.rewardSymbol,
        colorClass: "text-emerald-400",
      };
    }
    if (mainTab === "referrals") {
      return {
        prefix: "+",
        value: entry.periodGain.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        symbol: entry.rewardSymbol,
        colorClass: "text-[#F9D13E]",
      };
    }
    if (mainTab === "ecGas") {
      const cap = entry.gasCapacity ?? entry.stakedECoin;
      return {
        prefix: "",
        value: cap.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        symbol: "ecGas",
        colorClass: "text-emerald-400",
      };
    }
    if (isStablePool) {
      return {
        prefix: "+$",
        value: entry.periodGain.toLocaleString("en-US", {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        }),
        symbol: "Stables",
        colorClass: "text-white",
      };
    }
    return {
      prefix: "+",
      value: entry.periodGain.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }),
      symbol: entry.rewardSymbol,
      colorClass: "text-white",
    };
  })();

  const fullPrimaryDisplay = `${primaryMetric.prefix}${primaryMetric.value} ${primaryMetric.symbol}`;
  const elasticPrimaryClass = getElasticPrimaryNumberSize(fullPrimaryDisplay);

  const referralBadgeLabel =
    referralMode === "level1"
      ? "Nível 1 · Direto"
      : referralMode === "level2"
      ? "Nível 2 · Indireto"
      : referralMode === "level3"
      ? "Nível 3 · Rede"
      : "3 Níveis (L1–L3)";

  const nonZeroRefTokens = entry.tokenBreakdown
    ? (Object.entries(entry.tokenBreakdown) as [string, number][]).filter(
        ([, val]) => val > 0.0001
      )
    : [];

  const stakeFormatted = entry.stakedECoin.toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });

  const gasRemFormatted = (entry.gasRemaining ?? 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });

  const gasECoinCapStr = (entry.gasCapacityECoin ?? 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
  const gasECoinRemStr = (entry.gasRemainingECoin ?? 0).toLocaleString("en-US", {
    maximumFractionDigits: 2,
  });
  const gasStableCapStr = (entry.gasCapacityStable ?? 0).toLocaleString(
    "en-US",
    { maximumFractionDigits: 2 }
  );
  const gasStableRemStr = (entry.gasRemainingStable ?? 0).toLocaleString(
    "en-US",
    { maximumFractionDigits: 2 }
  );

  return (
    <div
      className={`p-3 sm:p-4 rounded-2xl border space-y-2.5 transition ${
        isCurrentUser
          ? "bg-[#D4AF37]/15 border-[#D4AF37]/50"
          : "bg-white/[0.03] hover:bg-white/[0.06] border-white/10"
      }`}
    >
      {/* LINHA 1 (TOPO): MEDALHA + AVATAR + CARTEIRA | VALOR ELÁSTICO + BSCSCAN */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <RankMedal rank={rank} />

          {/* Avatar circular */}
          <div className="w-8 h-8 sm:w-10 sm:h-10 shrink-0 rounded-full bg-gradient-to-tr from-[#D4AF37] to-amber-300 p-[1.5px]">
            <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center font-black text-[11px] sm:text-xs text-[#F9D13E]">
              {entry.address.slice(2, 4).toUpperCase()}
            </div>
          </div>

          <div className="flex items-center gap-1.5 min-w-0">
            <span className="text-white font-bold text-[clamp(0.72rem,3.1vw,0.875rem)] font-mono truncate">
              {entry.displayName}
            </span>
            {isCurrentUser && (
              <span className="px-1.5 py-0.5 rounded bg-[#D4AF37] text-black font-black text-[9px] uppercase shrink-0">
                TU
              </span>
            )}
          </div>
        </div>

        {/* VALOR PRINCIPAL ELÁSTICO + LINK BSCSCAN */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <div
            className={`font-mono font-black tabular-nums whitespace-nowrap transition-all duration-150 ${elasticPrimaryClass} ${primaryMetric.colorClass}`}
          >
            {primaryMetric.prefix}
            {primaryMetric.value}{" "}
            <span className="text-[10px] sm:text-xs font-normal text-white/70">
              {primaryMetric.symbol}
            </span>
          </div>

          <a
            href={bscScanUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Verificar contrato e transações na BscScan"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/5 hover:bg-[#D4AF37]/20 border border-white/10 hover:border-[#D4AF37]/40 text-[10px] font-mono text-white/70 hover:text-[#F9D13E] transition whitespace-nowrap"
          >
            <ShieldCheck size={10} className="text-[#D4AF37]" />
            <span>BscScan</span>
            <ExternalLink size={9} />
          </a>
        </div>
      </div>

      {/* LINHA 2 (FAIXA DE LARGURA TOTAL): BADGES, VIP, STAKE E BREAKDOWNS (ZERO SOBREPOSIÇÃO) */}
      <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center gap-1.5 font-mono">
        {mainTab === "referrals" ? (
          <>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#ff007f]/20 text-pink-300 border border-[#ff007f]/30 inline-flex items-center gap-1 whitespace-nowrap">
              <Users size={10} />
              {referralBadgeLabel}
            </span>

            <span className="px-2 py-0.5 rounded-full text-[10px] bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black font-black whitespace-nowrap">
              {entry.vipTier}
            </span>

            <span className="text-[10px] sm:text-[11px] text-white/75 whitespace-nowrap">
              Convidados:{" "}
              <strong className="text-white">
                {entry.directReferralsCount ?? 0}
              </strong>{" "}
              <span className="text-emerald-400/90">
                (L1:{entry.l1Count ?? 0} · L2:{entry.l2Count ?? 0} · L3:
                {entry.l3Count ?? 0})
              </span>
            </span>

            {referralMode === "all" && (
              <span
                className={`px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-white/75 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                  `L1:+${(entry.l1Gain ?? 0).toFixed(2)}`
                )}`}
              >
                L1: +{(entry.l1Gain ?? 0).toFixed(2)} · L2: +
                {(entry.l2Gain ?? 0).toFixed(2)} · L3: +
                {(entry.l3Gain ?? 0).toFixed(2)}
              </span>
            )}

            {nonZeroRefTokens.map(([sym, val]) => {
              const valStr = `+${val.toFixed(2)} ${sym}`;
              return (
                <span
                  key={sym}
                  className={`px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-white/80 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                    valStr
                  )}`}
                >
                  {valStr}
                </span>
              );
            })}
          </>
        ) : mainTab === "ecGas" ? (
          <>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-1 whitespace-nowrap">
              <Zap size={10} />
              ecGas Power
            </span>

            <span className="px-2 py-0.5 rounded-full text-[10px] bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black font-black whitespace-nowrap">
              {entry.vipTier}
            </span>

            <span
              className={`text-white/75 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                gasRemFormatted
              )}`}
            >
              Restante Total:{" "}
              <strong className="text-emerald-300">{gasRemFormatted}</strong> (
              {entry.poolSharePercent.toFixed(1)}%)
            </span>

            {/* DETALHE EXPLÍCITO: BOT ECOIN VS BOT STABLES (USDT & E-USD) */}
            {(entry.gasCapacityECoin ?? 0) > 0 && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/30 text-[#F9D13E] tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                  gasECoinCapStr
                )}`}
              >
                <Bot size={10} />
                Bot eCoin: <strong>{gasECoinCapStr}</strong> (ecGasRest:{" "}
                {gasECoinRemStr})
              </span>
            )}

            {(entry.gasCapacityStable ?? 0) > 0 && (
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#ff007f]/15 border border-[#ff007f]/30 text-pink-300 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                  gasStableCapStr
                )}`}
              >
                <Bot size={10} />
                Bot Stables (USDT/E-USD): <strong>{gasStableCapStr}</strong>{" "}
                (ecGasRest: {gasStableRemStr})
              </span>
            )}

            {(entry.gasSpentUSDT ?? 0) > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] tabular-nums whitespace-nowrap">
                Compra: {(entry.gasSpentUSDT ?? 0).toFixed(2)} USDT
              </span>
            )}
            {(entry.gasSpentEUSD ?? 0) > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-pink-500/15 text-pink-300 text-[10px] tabular-nums whitespace-nowrap">
                Compra: {(entry.gasSpentEUSD ?? 0).toFixed(2)} E-USD
              </span>
            )}
            {(entry.gasSpentECoin ?? 0) > 0 && (
              <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-[#F9D13E] text-[10px] tabular-nums whitespace-nowrap">
                Compra: {(entry.gasSpentECoin ?? 0).toFixed(2)} eCoin
              </span>
            )}
          </>
        ) : (
          <>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap ${
                entry.poolType === "ECOIN"
                  ? "bg-amber-500/20 text-[#F9D13E] border border-amber-500/30"
                  : "bg-[#ff007f]/20 text-pink-300 border border-[#ff007f]/30"
              }`}
            >
              {entry.poolType === "ECOIN"
                ? "eCoin Pool"
                : "Stable Pool · USDT + E-USD"}
            </span>

            <span className="px-2 py-0.5 rounded-full text-[10px] bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black font-black whitespace-nowrap">
              {entry.vipTier}
            </span>

            <span
              className={`text-white/70 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                stakeFormatted
              )}`}
            >
              Stake: <strong className="text-white">{stakeFormatted}</strong>{" "}
              eCoin{" "}
              <span className="text-emerald-400">
                ({entry.poolSharePercent.toFixed(2)}% Pool)
              </span>
            </span>

            {/* Detalhe duplo USDT + E-USD para Stable Pool */}
            {isStablePool &&
              (traderMode === "topGainers" ? (
                <>
                  <span
                    className={`px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                      (entry.periodUSDT ?? 0).toFixed(4)
                    )}`}
                  >
                    +{(entry.periodUSDT ?? 0).toFixed(4)} USDT
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md bg-pink-500/15 text-pink-300 border border-pink-500/30 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                      (entry.periodEUSD ?? 0).toFixed(4)
                    )}`}
                  >
                    +{(entry.periodEUSD ?? 0).toFixed(4)} E-USD
                  </span>
                </>
              ) : (
                <>
                  <span
                    className={`px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-0.5 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                      (entry.liveUSDT ?? 0).toFixed(4)
                    )}`}
                  >
                    <Flame size={10} />+{(entry.liveUSDT ?? 0).toFixed(4)} USDT
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded-md bg-pink-500/15 text-pink-300 border border-pink-500/30 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                      (entry.liveEUSD ?? 0).toFixed(4)
                    )}`}
                  >
                    +{(entry.liveEUSD ?? 0).toFixed(4)} E-USD
                  </span>
                </>
              ))}

            {/* Sub-detalhe Live no modo Top Margin para Pool eCoin */}
            {traderMode === "topMargin" && !isStablePool && (
              <span
                className={`px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 inline-flex items-center gap-1 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                  entry.liveProfit.toFixed(2)
                )}`}
              >
                <Flame size={10} />
                Live: +{entry.liveProfit.toFixed(2)} {entry.rewardSymbol}
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}