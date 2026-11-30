"use client";

import React, { useMemo, useState } from "react";
import {
  Clock,
  RefreshCw,
  Search,
  ExternalLink,
  ShieldCheck,
  Zap,
  Bot,
  Sparkles,
  CheckCircle2,
  PauseCircle,
} from "lucide-react";
import { useAccount } from "wagmi";
import {
  usePendingRewards,
  STABLE_STAKING_PROXY,
  ECOIN_STAKING_PROXY,
} from "@/hooks/ranking/usePendingRewards";
import {
  shortenWallet,
  getElasticPrimaryNumberSize,
  getElasticBadgeNumberSize,
} from "./rankingTypes";

type PendingPoolFilter = "ALL" | "STABLE" | "ECOIN";

function formatCrypto(val: number, maxDecimals = 6): string {
  if (val === 0) return "0.00";
  return val.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: maxDecimals,
  });
}

export function PendingRewardsTab() {
  const { address } = useAccount();
  const { rows, isLoading, error, refetch } = usePendingRewards();

  const [poolFilter, setPoolFilter] = useState<PendingPoolFilter>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [onlyWithPending, setOnlyWithPending] = useState<boolean>(false);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    return rows
      .filter((item) => {
        if (poolFilter !== "ALL" && item.poolType !== poolFilter) return false;
        if (q && !item.address.toLowerCase().includes(q)) return false;

        const hasPending =
          item.pendingUSDT > 0 ||
          item.pendingEUSD > 0 ||
          item.pendingECoin > 0;
        if (onlyWithPending && !hasPending) return false;

        return true;
      })
      .sort((a, b) => {
        const aScore =
          a.poolType === "ECOIN"
            ? a.pendingECoin
            : a.pendingUSDT + a.pendingEUSD;
        const bScore =
          b.poolType === "ECOIN"
            ? b.pendingECoin
            : b.pendingUSDT + b.pendingEUSD;
        return bScore - aScore || b.stakedECoin - a.stakedECoin;
      });
  }, [rows, poolFilter, searchQuery, onlyWithPending]);

  // Totais globais ao vivo por ativo
  const globalTotals = useMemo(() => {
    let totalUSDT = 0;
    let totalEUSD = 0;
    let totalECoin = 0;
    let totalStaked = 0;

    for (const r of rows) {
      totalUSDT += r.pendingUSDT;
      totalEUSD += r.pendingEUSD;
      totalECoin += r.pendingECoin;
      totalStaked += r.stakedECoin;
    }

    return { totalUSDT, totalEUSD, totalECoin, totalStaked };
  }, [rows]);

  // Resumo da carteira conectada
  const myPendingSummary = useMemo(() => {
    if (!address) return null;
    const mine = rows.filter(
      (r) => r.address.toLowerCase() === address.toLowerCase()
    );
    if (mine.length === 0) return null;

    return mine.reduce(
      (acc, cur) => ({
        pendingUSDT: acc.pendingUSDT + cur.pendingUSDT,
        pendingEUSD: acc.pendingEUSD + cur.pendingEUSD,
        pendingECoin: acc.pendingECoin + cur.pendingECoin,
        gasRestStable:
          acc.gasRestStable + (cur.poolType === "STABLE" ? cur.gasRest : 0),
        gasRestECoin:
          acc.gasRestECoin + (cur.poolType === "ECOIN" ? cur.gasRest : 0),
      }),
      {
        pendingUSDT: 0,
        pendingEUSD: 0,
        pendingECoin: 0,
        gasRestStable: 0,
        gasRestECoin: 0,
      }
    );
  }, [rows, address]);

  const totalUsdtStr = formatCrypto(globalTotals.totalUSDT, 4);
  const totalEusdStr = formatCrypto(globalTotals.totalEUSD, 4);
  const totalEcoinStr = formatCrypto(globalTotals.totalECoin, 4);

  return (
    <div className="space-y-4">
      {/* CABEÇALHO DESCRITIVO + BOTÃO SYNC */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-start gap-2">
          <span className="relative flex h-2.5 w-2.5 mt-1.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F9D13E] opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#D4AF37]" />
          </span>
          <p className="text-[11px] sm:text-xs text-zinc-300 leading-relaxed">
            Lucros pendentes por resgatar (Claim) ao vivo de cada carteira nas
            pools{" "}
            <span className="text-pink-300 font-semibold">
              Bot Stables (USDT &amp; E-USD)
            </span>{" "}
            e <span className="text-[#F9D13E] font-semibold">Bot eCoin</span>,
            incluindo <span className="text-emerald-300 font-mono">ecGasRest</span>.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void refetch()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl text-[11px] font-mono font-semibold bg-zinc-900 border border-[#D4AF37]/30 text-[#F9D13E] hover:bg-[#D4AF37]/10 transition disabled:opacity-50 shrink-0 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
          <span>Atualizar Pending</span>
        </button>
      </div>

      {/* CARDS DE TOTAIS PENDENTES GLOBAIS (COM NÚMEROS ELÁSTICOS) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <div className="p-3 rounded-2xl bg-emerald-500/[0.06] border border-emerald-500/25 flex items-center justify-between sm:flex-col sm:items-start gap-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-300/80">
            Total Pending USDT
          </span>
          <span
            className={`font-mono font-black text-emerald-300 tabular-nums whitespace-nowrap ${getElasticPrimaryNumberSize(
              totalUsdtStr
            )}`}
          >
            {totalUsdtStr} <span className="text-[10px] font-normal">USDT</span>
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[#ff007f]/[0.07] border border-[#ff007f]/25 flex items-center justify-between sm:flex-col sm:items-start gap-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-pink-300/80">
            Total Pending E-USD
          </span>
          <span
            className={`font-mono font-black text-pink-300 tabular-nums whitespace-nowrap ${getElasticPrimaryNumberSize(
              totalEusdStr
            )}`}
          >
            {totalEusdStr}{" "}
            <span className="text-[10px] font-normal">E-USD</span>
          </span>
        </div>

        <div className="p-3 rounded-2xl bg-[#D4AF37]/[0.08] border border-[#D4AF37]/30 flex items-center justify-between sm:flex-col sm:items-start gap-1">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#F9D13E]/85">
            Total Pending eCoin
          </span>
          <span
            className={`font-mono font-black text-[#F9D13E] tabular-nums whitespace-nowrap ${getElasticPrimaryNumberSize(
              totalEcoinStr
            )}`}
          >
            {totalEcoinStr}{" "}
            <span className="text-[10px] font-normal">eCoin</span>
          </span>
        </div>
      </div>

      {/* FILTRO DE POOL (BOT STABLES VS BOT ECOIN) + PESQUISA CARTEIRA */}
      <div className="space-y-2.5">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-2xl bg-black/60 border border-[#D4AF37]/35 text-[10px] sm:text-xs font-black">
          <button
            type="button"
            onClick={() => setPoolFilter("ALL")}
            className={`py-2 px-1.5 rounded-xl transition cursor-pointer truncate ${
              poolFilter === "ALL"
                ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                : "text-white/70 hover:text-white"
            }`}
          >
            Todas ({rows.length})
          </button>

          <button
            type="button"
            onClick={() => setPoolFilter("STABLE")}
            className={`py-2 px-1.5 rounded-xl transition cursor-pointer truncate ${
              poolFilter === "STABLE"
                ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                : "text-white/70 hover:text-white"
            }`}
          >
            Bot Stables
          </button>

          <button
            type="button"
            onClick={() => setPoolFilter("ECOIN")}
            className={`py-2 px-1.5 rounded-xl transition cursor-pointer truncate ${
              poolFilter === "ECOIN"
                ? "bg-gradient-to-r from-[#F9D13E] to-[#D4AF37] text-black"
                : "text-white/70 hover:text-white"
            }`}
          >
            Bot eCoin
          </button>
        </div>

        {/* Barra de Pesquisa + Checkbox Apenas Pendentes > 0 */}
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filtrar carteira (0x...)"
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-black/50 border border-white/10 focus:border-[#D4AF37]/50 outline-none text-xs font-mono text-white placeholder:text-zinc-500"
            />
          </div>

          <button
            type="button"
            onClick={() => setOnlyWithPending((prev) => !prev)}
            className={`px-3 py-2 rounded-xl border text-[11px] font-mono font-semibold transition cursor-pointer whitespace-nowrap ${
              onlyWithPending
                ? "bg-[#D4AF37]/20 border-[#D4AF37]/50 text-[#F9D13E]"
                : "bg-white/[0.03] border-white/10 text-white/60 hover:text-white"
            }`}
          >
            {onlyWithPending ? "✓ Só Lucro > 0" : "Mostrar Todas"}
          </button>
        </div>

        {/* Links dos Proxies Auditados */}
        <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-white/55">
          <a
            href={`https://bscscan.com/address/${STABLE_STAKING_PROXY}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/10 hover:border-pink-400/40 hover:text-pink-300 transition"
          >
            <span>Proxy Stable: {shortenWallet(STABLE_STAKING_PROXY)}</span>
            <ExternalLink size={10} />
          </a>

          <a
            href={`https://bscscan.com/address/${ECOIN_STAKING_PROXY}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/[0.03] border border-white/10 hover:border-[#F9D13E]/40 hover:text-[#F9D13E] transition"
          >
            <span>Proxy eCoin: {shortenWallet(ECOIN_STAKING_PROXY)}</span>
            <ExternalLink size={10} />
          </a>
        </div>
      </div>

      {/* LISTA DE CARTEIRAS E LUCROS PENDENTES */}
      {isLoading ? (
        <div className="py-12 text-center text-xs font-mono text-white/50">
          A ler lucros pendentes e GasRest on-chain das duas pools...
        </div>
      ) : error ? (
        <div className="py-10 text-center text-xs font-mono text-red-400">
          {error}
        </div>
      ) : filteredRows.length === 0 ? (
        <div className="py-12 text-center text-xs font-mono text-white/50">
          Nenhuma carteira encontrada para este filtro.
        </div>
      ) : (
        <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-0.5">
          {filteredRows.map((item, idx) => {
            const isMine =
              Boolean(address) &&
              item.address.toLowerCase() === address?.toLowerCase();

            const stakeStr = formatCrypto(item.stakedECoin, 2);
            const gasRestStr = formatCrypto(item.gasRest, 4);
            const usdtStr = formatCrypto(item.pendingUSDT, 6);
            const eusdStr = formatCrypto(item.pendingEUSD, 6);
            const ecoinStr = formatCrypto(item.pendingECoin, 6);

            return (
              <div
                key={`${item.poolType}-${item.address}`}
                className={`p-3 sm:p-3.5 rounded-2xl border space-y-2.5 transition ${
                  isMine
                    ? "bg-[#D4AF37]/15 border-[#D4AF37]/50"
                    : "bg-white/[0.03] hover:bg-white/[0.05] border-white/10"
                }`}
              >
                {/* LINHA SUPERIOR: POSIÇÃO + CARTEIRA + BOTÃO BSCSCAN */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[11px] font-mono font-bold text-white/70 shrink-0">
                      {idx + 1}
                    </span>

                    <span className="font-mono font-bold text-white text-[clamp(0.74rem,3.2vw,0.875rem)] truncate">
                      {shortenWallet(item.address)}
                    </span>

                    {isMine && (
                      <span className="px-1.5 py-0.5 rounded bg-[#D4AF37] text-black font-black text-[9px] uppercase shrink-0">
                        TU
                      </span>
                    )}
                  </div>

                  <a
                    href={`https://bscscan.com/address/${item.address}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white/5 hover:bg-[#D4AF37]/20 border border-white/10 text-[10px] font-mono text-white/70 hover:text-[#F9D13E] transition shrink-0 whitespace-nowrap"
                  >
                    <ShieldCheck size={11} className="text-[#D4AF37]" />
                    <span>BscScan</span>
                    <ExternalLink size={10} />
                  </a>
                </div>

                {/* LINHA DO MEIO: POOL TAG + STAKE + STATUS GAS */}
                <div className="flex flex-wrap items-center gap-1.5 font-mono">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black whitespace-nowrap ${
                      item.poolType === "ECOIN"
                        ? "bg-amber-500/20 text-[#F9D13E] border border-amber-500/30"
                        : "bg-[#ff007f]/20 text-pink-300 border border-[#ff007f]/30"
                    }`}
                  >
                    <Bot size={10} />
                    {item.poolType === "ECOIN"
                      ? "Pool eCoin"
                      : "Stable / eDollar"}
                  </span>

                  <span
                    className={`px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/10 text-white/80 tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                      stakeStr
                    )}`}
                  >
                    Stake: <strong className="text-white">{stakeStr}</strong>{" "}
                    eCoin
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                      gasRestStr
                    )} ${
                      item.gasRest > 0
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                        : "bg-red-500/10 border-red-500/30 text-red-300"
                    }`}
                  >
                    <Zap size={10} />
                    ecGasRest: <strong>{gasRestStr}</strong>
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-bold whitespace-nowrap ${
                      item.willAccumulate
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-zinc-800 text-zinc-400"
                    }`}
                  >
                    {item.willAccumulate ? (
                      <>
                        <CheckCircle2 size={10} /> Trading Active
                      </>
                    ) : (
                      <>
                        <PauseCircle size={10} /> Trading Paused
                      </>
                    )}
                  </span>
                </div>

                {/* CAIXA DE LUCROS PENDENTES POR SACAR (ELÁSTICO) */}
                <div className="p-2.5 rounded-xl bg-black/50 border border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-white/55 whitespace-nowrap">
                    <Clock size={11} className="text-[#F9D13E]" />
                    <span>Pending Claim:</span>
                  </span>

                  {item.poolType === "STABLE" ? (
                    <div className="flex flex-wrap items-center justify-end gap-1.5 font-mono">
                      <span
                        className={`px-2 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 font-black text-emerald-300 tabular-nums whitespace-nowrap ${getElasticPrimaryNumberSize(
                          usdtStr
                        )}`}
                      >
                        {usdtStr}{" "}
                        <span className="text-[10px] font-normal">USDT</span>
                      </span>

                      <span
                        className={`px-2 py-0.5 rounded-lg bg-pink-500/15 border border-pink-500/30 font-black text-pink-300 tabular-nums whitespace-nowrap ${getElasticPrimaryNumberSize(
                          eusdStr
                        )}`}
                      >
                        {eusdStr}{" "}
                        <span className="text-[10px] font-normal">E-USD</span>
                      </span>
                    </div>
                  ) : (
                    <div className="font-mono">
                      <span
                        className={`px-2.5 py-0.5 rounded-lg bg-[#D4AF37]/15 border border-[#D4AF37]/35 font-black text-[#F9D13E] tabular-nums whitespace-nowrap ${getElasticPrimaryNumberSize(
                          ecoinStr
                        )}`}
                      >
                        {ecoinStr}{" "}
                        <span className="text-[10px] font-normal">eCoin</span>
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* BARRA RESUMO DA CARTEIRA CONECTADA */}
      {myPendingSummary && (
        <div className="p-3 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 space-y-1.5 font-mono text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Sparkles size={13} className="text-[#F9D13E]" />
              Os Meus Lucros Pendentes
            </span>
            <span className="text-[10px] text-white/70">
              GasRest: {myPendingSummary.gasRestStable.toFixed(2)} (Stables) ·{" "}
              {myPendingSummary.gasRestECoin.toFixed(2)} (eCoin)
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                formatCrypto(myPendingSummary.pendingUSDT, 4)
              )}`}
            >
              +{formatCrypto(myPendingSummary.pendingUSDT, 4)} USDT
            </span>
            <span
              className={`px-2 py-0.5 rounded bg-pink-500/20 text-pink-300 font-bold tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                formatCrypto(myPendingSummary.pendingEUSD, 4)
              )}`}
            >
              +{formatCrypto(myPendingSummary.pendingEUSD, 4)} E-USD
            </span>
            <span
              className={`px-2 py-0.5 rounded bg-[#D4AF37]/20 text-[#F9D13E] font-bold tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                formatCrypto(myPendingSummary.pendingECoin, 4)
              )}`}
            >
              +{formatCrypto(myPendingSummary.pendingECoin, 4)} eCoin
            </span>
          </div>
        </div>
      )}
    </div>
  );
}