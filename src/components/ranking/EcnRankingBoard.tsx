"use client";

import React, { useState, useEffect } from "react";
import {
  Trophy,
  RefreshCw,
  Flame,
  Lock,
  TrendingUp,
  Users,
  Bot,
} from "lucide-react";
import { useAccount } from "wagmi";
import {
  MainRankingTab,
  TraderSubMode,
  ReferralSubMode,
  PoolFilter,
  EcGasBotFilter,
  TimeWindowKey,
  TIME_WINDOWS,
  REFERRAL_LEVEL_FILTERS,
  getElasticBadgeNumberSize,
} from "./rankingTypes";
import { useEcnRanking } from "@/hooks/ranking/useEcnRanking";
import { RankingRowCard } from "./RankingRowCard";
import { LiveClaimsTab } from "./LiveClaimsTab";
import { PendingRewardsTab } from "./PendingRewardsTab";

export function EcnRankingBoard() {
  const { address } = useAccount();

  const [mainTab, setMainTab] = useState<MainRankingTab>("ecnTrader");
  const [traderMode, setTraderMode] = useState<TraderSubMode>("topMargin");
  const [referralMode, setReferralMode] = useState<ReferralSubMode>("all");
  const [poolFilter, setPoolFilter] = useState<PoolFilter>("ALL");
  const [ecGasBotFilter, setEcGasBotFilter] = useState<EcGasBotFilter>("ALL");
  const [timeWindow, setTimeWindow] = useState<TimeWindowKey>("90d");

  const [secondsLeft, setSecondsLeft] = useState<number>(9790);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 10800));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const minutes = String(Math.floor((secondsLeft % 3600) / 60)).padStart(
    2,
    "0"
  );
  const seconds = String(secondsLeft % 60).padStart(2, "0");

  const { entries, isLoading, refetch } = useEcnRanking({
    mainTab,
    traderMode,
    referralMode,
    poolFilter,
    ecGasBotFilter,
    timeWindow,
  });

  const myIndex = address
    ? entries.findIndex(
        (item) => item.address.toLowerCase() === address.toLowerCase()
      )
    : -1;
  const myEntry = myIndex >= 0 ? entries[myIndex] : null;

  const showTimeFilters =
    (mainTab === "ecnTrader" && traderMode === "topGainers") ||
    mainTab === "referrals" ||
    mainTab === "ecGas";

  const isCustomFeedTab = mainTab === "liveClaims" || mainTab === "pending";

  const myFooterMetric = myEntry
    ? mainTab === "ecnTrader" && traderMode !== "topGainers"
      ? myEntry.poolType === "STABLE"
        ? `Live: +${(myEntry.liveUSDT ?? 0).toFixed(2)} USDT · +${(
            myEntry.liveEUSD ?? 0
          ).toFixed(2)} E-USD`
        : `Live: +${myEntry.liveProfit.toFixed(2)} ${myEntry.rewardSymbol}`
      : myEntry.poolType === "STABLE" && mainTab === "ecnTrader"
      ? `+${(myEntry.periodUSDT ?? 0).toFixed(2)} USDT · +${(
          myEntry.periodEUSD ?? 0
        ).toFixed(2)} E-USD`
      : mainTab === "ecGas"
      ? `${(myEntry.gasCapacity ?? myEntry.stakedECoin).toLocaleString("en-US", {
          maximumFractionDigits: 2,
        })} ecGas`
      : `+${myEntry.periodGain.toFixed(2)} ${myEntry.rewardSymbol}`
    : "";

  return (
    <section className="w-full max-w-3xl mx-auto bg-[#0D1017] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
      {/* CABEÇALHO DOURADO COM TROFÉU EM MARCA D'ÁGUA */}
      <div className="relative p-4 sm:p-6 bg-gradient-to-b from-[#D4AF37]/20 via-[#0D1017] to-[#0D1017] border-b border-white/10">
        <Trophy className="w-24 h-24 sm:w-28 sm:h-28 text-[#D4AF37]/10 absolute right-3 top-2 pointer-events-none" />

        <div className="flex items-center justify-between gap-2 mb-4">
          <h2 className="text-[clamp(1.25rem,5vw,1.875rem)] font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#F9D13E] to-[#D4AF37]">
            Ranking On-Chain
          </h2>

          {!isCustomFeedTab && (
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] font-mono text-white/80 cursor-pointer shrink-0"
            >
              <RefreshCw
                size={12}
                className={isLoading ? "animate-spin text-[#F9D13E]" : ""}
              />
              <span>BSC Sync</span>
            </button>
          )}
        </div>

        {/* ABAS PRINCIPAIS RESPONSIVAS (TODAS VISÍVEIS SEM CORTE LATERAL EM 320px) */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 border-b border-white/10 pb-3 text-[11px] sm:text-xs font-bold">
          <button
            type="button"
            onClick={() => setMainTab("ecnTrader")}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              mainTab === "ecnTrader"
                ? "bg-[#F9D13E] text-black font-black shadow-sm shadow-[#D4AF37]/30"
                : "bg-white/[0.04] text-white/65 hover:text-white hover:bg-white/10"
            }`}
          >
            ecnTrader
          </button>

          <button
            type="button"
            onClick={() => setMainTab("referrals")}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              mainTab === "referrals"
                ? "bg-[#F9D13E] text-black font-black shadow-sm shadow-[#D4AF37]/30"
                : "bg-white/[0.04] text-white/65 hover:text-white hover:bg-white/10"
            }`}
          >
            Referências
          </button>

          <button
            type="button"
            onClick={() => setMainTab("ecGas")}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer ${
              mainTab === "ecGas"
                ? "bg-[#F9D13E] text-black font-black shadow-sm shadow-[#D4AF37]/30"
                : "bg-white/[0.04] text-white/65 hover:text-white hover:bg-white/10"
            }`}
          >
            ecGas &amp; VIP
          </button>

          <button
            type="button"
            onClick={() => setMainTab("liveClaims")}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5 ${
              mainTab === "liveClaims"
                ? "bg-[#F9D13E] text-black font-black shadow-sm shadow-[#D4AF37]/30"
                : "bg-white/[0.04] text-white/65 hover:text-white hover:bg-white/10"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                mainTab === "liveClaims" ? "bg-black" : "bg-emerald-400"
              }`}
            />
            <span>Live Claims</span>
          </button>

          <button
            type="button"
            onClick={() => setMainTab("pending")}
            className={`px-3 py-1.5 rounded-xl transition cursor-pointer inline-flex items-center gap-1.5 ${
              mainTab === "pending"
                ? "bg-[#F9D13E] text-black font-black shadow-sm shadow-[#D4AF37]/30"
                : "bg-white/[0.04] text-white/65 hover:text-white hover:bg-white/10"
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                mainTab === "pending" ? "bg-black" : "bg-amber-400"
              }`}
            />
            <span>Pending</span>
          </button>
        </div>

        {/* CONTEÚDO DO CABEÇALHO PARA AS 3 ABAS DE RANKING */}
        {!isCustomFeedTab && (
          <>
            {/* SUB-MODOS EM PÍLULA DOURADA — ECNTRADER */}
            {mainTab === "ecnTrader" && (
              <div className="mt-4 grid grid-cols-3 gap-1 p-1 rounded-2xl sm:rounded-full bg-black/60 border border-[#D4AF37]/40 text-[10px] sm:text-xs font-black">
                <button
                  type="button"
                  onClick={() => setTraderMode("topMargin")}
                  className={`py-2 px-1.5 rounded-xl sm:rounded-full flex items-center justify-center gap-1 transition cursor-pointer ${
                    traderMode === "topMargin"
                      ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Lock size={11} className="shrink-0" />
                  <span className="truncate">Top Margin</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTraderMode("liveProfit")}
                  className={`py-2 px-1.5 rounded-xl sm:rounded-full flex items-center justify-center gap-1 transition cursor-pointer ${
                    traderMode === "liveProfit"
                      ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Flame size={11} className="shrink-0" />
                  <span className="truncate">Live Profit</span>
                </button>

                <button
                  type="button"
                  onClick={() => setTraderMode("topGainers")}
                  className={`py-2 px-1.5 rounded-xl sm:rounded-full flex items-center justify-center gap-1 transition cursor-pointer ${
                    traderMode === "topGainers"
                      ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <TrendingUp size={11} className="shrink-0" />
                  <span className="truncate">Top Gainers</span>
                </button>
              </div>
            )}

            {/* SUB-MODOS EM PÍLULA DOURADA — REFERÊNCIAS (3 NÍVEIS + GERAL) */}
            {mainTab === "referrals" && (
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-2xl sm:rounded-full bg-black/60 border border-[#D4AF37]/40 text-[10px] sm:text-xs font-black">
                {REFERRAL_LEVEL_FILTERS.map((lvl) => (
                  <button
                    key={lvl.key}
                    type="button"
                    onClick={() => setReferralMode(lvl.key)}
                    className={`py-2 px-2 rounded-xl sm:rounded-full flex items-center justify-center gap-1 transition cursor-pointer ${
                      referralMode === lvl.key
                        ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                        : "text-white/70 hover:text-white"
                    }`}
                  >
                    <Users size={11} className="shrink-0" />
                    <span className="truncate">{lvl.shortLabel}</span>
                  </button>
                ))}
              </div>
            )}

            {/* SUB-MODOS EM PÍLULA DOURADA — ECGAS & VIP (BOT ECOIN VS BOT STABLES USDT/E-USD) */}
            {mainTab === "ecGas" && (
              <div className="mt-4 grid grid-cols-3 gap-1 p-1 rounded-2xl sm:rounded-full bg-black/60 border border-[#D4AF37]/40 text-[10px] sm:text-xs font-black">
                <button
                  type="button"
                  onClick={() => setEcGasBotFilter("ALL")}
                  className={`py-2 px-1.5 rounded-xl sm:rounded-full flex items-center justify-center gap-1 transition cursor-pointer ${
                    ecGasBotFilter === "ALL"
                      ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Bot size={11} className="shrink-0" />
                  <span className="truncate">Todos Bots</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEcGasBotFilter("ECOIN_BOT")}
                  className={`py-2 px-1.5 rounded-xl sm:rounded-full flex items-center justify-center gap-1 transition cursor-pointer ${
                    ecGasBotFilter === "ECOIN_BOT"
                      ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Bot size={11} className="shrink-0" />
                  <span className="truncate">Bot eCoin</span>
                </button>

                <button
                  type="button"
                  onClick={() => setEcGasBotFilter("STABLE_BOT")}
                  className={`py-2 px-1.5 rounded-xl sm:rounded-full flex items-center justify-center gap-1 transition cursor-pointer ${
                    ecGasBotFilter === "STABLE_BOT"
                      ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                      : "text-white/70 hover:text-white"
                  }`}
                >
                  <Bot size={11} className="shrink-0" />
                  <span className="truncate">Bot Stables</span>
                </button>
              </div>
            )}

            {/* TEXTO EXPLICATIVO CONTEXTUAL */}
            <p className="mt-3 text-[11px] sm:text-xs text-white/60 leading-relaxed">
              {mainTab === "ecnTrader" &&
                traderMode === "topMargin" &&
                "Ranking estático de principal em Staking (eCoin) e % de domínio do pool. Só altera se outro utilizador ultrapassar o montante bloqueado."}
              {mainTab === "ecnTrader" &&
                traderMode === "liveProfit" &&
                "Lucro ao vivo ainda não sacado em eCoin, USDT e E-USD. Assim que o utilizador realiza o saque na blockchain, sai automaticamente desta posição."}
              {mainTab === "ecnTrader" &&
                traderMode === "topGainers" &&
                "Maiores ganhadores acumulados em eCoin, USDT e E-USD verificados diretamente no armazenamento on-chain da BNB Smart Chain."}
              {mainTab === "referrals" &&
                referralMode === "all" &&
                "Comissões totais acumuladas nos 3 níveis de rede (L1 Direto + L2 Indireto + L3 Rede) via UnifiedReferralV2."}
              {mainTab === "referrals" &&
                referralMode === "level1" &&
                "Comissões e convidados diretos (Nível 1) vinculados diretamente ao link ou código do líder."}
              {mainTab === "referrals" &&
                referralMode === "level2" &&
                "Comissões e membros indiretos de 2.º nível (Nível 2) gerados pelos indicados diretos."}
              {mainTab === "referrals" &&
                referralMode === "level3" &&
                "Comissões e expansão profunda de 3.º nível (Nível 3 — Rede) no ecossistema EdenKingDom."}
              {mainTab === "ecGas" &&
                "Capacidade energética ecGas discriminada entre o Bot eCoin e o Bot Stables (USDT & E-USD) e estatuto VIP ativo."}
            </p>

            {/* FILTRO DE POOL + FILTRO TEMPORAL */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
              {showTimeFilters ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  {TIME_WINDOWS.map((w) => (
                    <button
                      key={w.key}
                      type="button"
                      onClick={() => setTimeWindow(w.key)}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition cursor-pointer ${
                        timeWindow === w.key
                          ? "bg-[#F9D13E] text-black"
                          : "bg-white/5 text-white/60 hover:bg-white/10"
                      }`}
                    >
                      {w.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-[11px] font-mono text-[#F9D13E]">
                  {traderMode === "topMargin"
                    ? "• Posição Estática On-Chain"
                    : "• Atualização em Tempo Real (Live)"}
                </div>
              )}

              {mainTab === "ecnTrader" && (
                <div className="flex items-center gap-1 bg-black/50 p-1 rounded-full border border-white/10 text-[10px] font-mono">
                  {(["ALL", "ECOIN", "STABLE"] as PoolFilter[]).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPoolFilter(p)}
                      className={`px-2.5 py-0.5 rounded-full cursor-pointer transition whitespace-nowrap ${
                        poolFilter === p
                          ? "bg-white/20 text-white font-bold"
                          : "text-white/50 hover:text-white"
                      }`}
                    >
                      {p === "ALL"
                        ? "Todos"
                        : p === "ECOIN"
                        ? "eCoin"
                        : "Stables (USDT/E-USD)"}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* CONTAGEM REGRESSIVA */}
            <div className="mt-3 text-[11px] font-mono text-white/50">
              Próxima atualização de classificação:{" "}
              <span className="text-white/80 font-bold">
                {hours} : {minutes} : {seconds}
              </span>
            </div>
          </>
        )}
      </div>

      {/* CORPO DINÂMICO: LIVE CLAIMS / PENDING / LISTA DO RANKING */}
      {mainTab === "liveClaims" ? (
        <div className="p-3.5 sm:p-5">
          <LiveClaimsTab />
        </div>
      ) : mainTab === "pending" ? (
        <div className="p-3.5 sm:p-5">
          <PendingRewardsTab />
        </div>
      ) : (
        <>
          <div className="p-3.5 sm:p-5 space-y-2.5 max-h-[540px] overflow-y-auto">
            {isLoading ? (
              <div className="py-12 text-center text-xs font-mono text-white/50">
                A sincronizar posições on-chain na BNB Smart Chain...
              </div>
            ) : entries.length === 0 ? (
              <div className="py-12 text-center text-xs font-mono text-white/50">
                Nenhum registo encontrado para este filtro na janela atual.
              </div>
            ) : (
              entries.map((entry, idx) => (
                <RankingRowCard
                  key={`${entry.address}-${entry.poolType}-${idx}`}
                  rank={idx + 1}
                  entry={entry}
                  mainTab={mainTab}
                  traderMode={traderMode}
                  referralMode={referralMode}
                  isCurrentUser={
                    Boolean(address) &&
                    entry.address.toLowerCase() === address?.toLowerCase()
                  }
                />
              ))
            )}
          </div>

          {/* BARRA FIXA DA POSIÇÃO DO UTILIZADOR CONECTADO (RESPONSIVA & ELÁSTICA) */}
          {myEntry && (
            <div className="p-3 sm:p-4 bg-[#D4AF37]/15 border-t border-[#D4AF37]/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-xs font-mono">
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2 py-0.5 rounded-lg bg-[#D4AF37] text-black font-black shrink-0">
                  #{myIndex + 1}
                </span>
                <div className="min-w-0">
                  <div className="text-white font-bold truncate">
                    A Minha Posição ({myEntry.vipTier})
                  </div>
                  <div className="text-[10px] sm:text-[11px] text-white/70 truncate">
                    {mainTab === "referrals"
                      ? `Rede: ${myEntry.directReferralsCount ?? 0} convidados (L1:${
                          myEntry.l1Count ?? 0
                        } · L2:${myEntry.l2Count ?? 0} · L3:${
                          myEntry.l3Count ?? 0
                        })`
                      : mainTab === "ecGas"
                      ? `Bot eCoin: ${(
                          myEntry.gasCapacityECoin ?? 0
                        ).toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })} · Bot Stables: ${(
                          myEntry.gasCapacityStable ?? 0
                        ).toLocaleString("en-US", {
                          maximumFractionDigits: 2,
                        })}`
                      : `Stake: ${myEntry.stakedECoin.toFixed(
                          2
                        )} eCoin (${myEntry.poolSharePercent.toFixed(2)}% Pool)`}
                  </div>
                </div>
              </div>

              <div
                className={`sm:text-right font-black text-[#F9D13E] tabular-nums whitespace-nowrap pl-9 sm:pl-0 ${getElasticBadgeNumberSize(
                  myFooterMetric
                )}`}
              >
                {myFooterMetric}
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}