"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  Bot,
  Gift,
  Users,
  ExternalLink,
  RefreshCw,
  Clock,
  Sparkles,
} from "lucide-react";
import {
  useLiveClaims,
  ClaimCategory,
  LiveClaimItem,
} from "@/hooks/ranking/useLiveClaims";
import {
  getElasticPrimaryNumberSize,
  getElasticBadgeNumberSize,
} from "./rankingTypes";

type PeriodFilter = "1d" | "7d" | "15d" | "30d" | "90d";

const PERIOD_OPTIONS: Array<{ id: PeriodFilter; label: string; ms: number }> = [
  { id: "1d", label: "1 Dia", ms: 1 * 24 * 60 * 60 * 1000 },
  { id: "7d", label: "7 Dia", ms: 7 * 24 * 60 * 60 * 1000 },
  { id: "15d", label: "15 Dia", ms: 15 * 24 * 60 * 60 * 1000 },
  { id: "30d", label: "30 Dia", ms: 30 * 24 * 60 * 60 * 1000 },
  { id: "90d", label: "90 Dia", ms: 90 * 24 * 60 * 60 * 1000 },
];

const CATEGORY_TABS: Array<{
  id: ClaimCategory;
  label: string;
  icon: typeof Activity;
}> = [
  { id: "all", label: "Todos", icon: Activity },
  { id: "bot_profit", label: "Bot Profit", icon: Bot },
  { id: "airdrop", label: "Airdrop", icon: Gift },
  { id: "referral", label: "Referral", icon: Users },
];

function shortenAddress(addr: string) {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

function formatRelativeTime(timestampMs: number) {
  if (!timestampMs) return "Agora";
  const diffSec = Math.max(0, Math.floor((Date.now() - timestampMs) / 1000));
  if (diffSec < 60) return `há ${diffSec}s`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `há ${diffMin} min`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `há ${diffHour}h`;
  const diffDays = Math.floor(diffHour / 24);
  return `há ${diffDays}d`;
}

function getCategoryBadgeStyle(category: LiveClaimItem["category"]) {
  switch (category) {
    case "bot_profit":
      return "bg-[#D4AF37]/15 text-[#F9D13E] border-[#D4AF37]/40";
    case "airdrop":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/40";
    case "referral":
      return "bg-sky-500/15 text-sky-300 border-sky-500/40";
  }
}

export function LiveClaimsTab() {
  const {
    claims,
    isLoading,
    isLoadingOlder,
    error,
    hasMoreHistory,
    loadOlder,
    refetch,
  } = useLiveClaims();

  const [selectedCategory, setSelectedCategory] =
    useState<ClaimCategory>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodFilter>("7d");

  const filteredClaims = useMemo(() => {
    const periodObj = PERIOD_OPTIONS.find((p) => p.id === selectedPeriod);
    const cutoff = periodObj ? Date.now() - periodObj.ms : 0;

    return claims.filter((item) => {
      if (selectedCategory !== "all" && item.category !== selectedCategory) {
        return false;
      }
      if (item.timestamp > 0 && item.timestamp < cutoff) {
        return false;
      }
      return true;
    });
  }, [claims, selectedCategory, selectedPeriod]);

  const categoryCounts = useMemo(() => {
    return {
      all: claims.length,
      bot_profit: claims.filter((c) => c.category === "bot_profit").length,
      airdrop: claims.filter((c) => c.category === "airdrop").length,
      referral: claims.filter((c) => c.category === "referral").length,
    };
  }, [claims]);

  const periodVolumeByToken = useMemo(() => {
    const totals: Record<string, number> = {};
    for (const item of filteredClaims) {
      totals[item.tokenSymbol] = (totals[item.tokenSymbol] ?? 0) + item.amount;
    }
    return Object.entries(totals);
  }, [filteredClaims]);

  return (
    <div className="space-y-4">
      {/* Cabeçalho descritivo + indicador Live */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div className="flex items-start gap-2">
          <span className="relative flex h-2.5 w-2.5 mt-1.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <p className="text-[11px] sm:text-xs text-zinc-300 leading-relaxed">
            Feed auditável ao vivo de resgates pagos pelos coletores{" "}
            <span className="text-[#F9D13E] font-medium">Bot Profit</span>,{" "}
            <span className="text-emerald-300 font-medium">Airdrop</span> e{" "}
            <span className="text-sky-300 font-medium">Referral</span> via{" "}
            <span className="text-zinc-200 font-mono">
              EdenActivityRegistry
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => refetch()}
          disabled={isLoading}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-xl text-[11px] font-medium bg-zinc-900 border border-[#D4AF37]/30 text-[#F9D13E] hover:bg-[#D4AF37]/10 transition disabled:opacity-50 shrink-0 cursor-pointer"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`}
          />
          <span>Atualizar Feed</span>
        </button>
      </div>

      {/* Sub-barra de categorias: Grid 2x2 no mobile, flex-wrap no desktop */}
      <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 border-b border-zinc-800/90 pb-3">
        {CATEGORY_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = selectedCategory === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedCategory(tab.id)}
              className={`inline-flex items-center justify-between sm:justify-start gap-1.5 px-3 py-2 rounded-xl text-[11px] sm:text-xs font-semibold transition border cursor-pointer ${
                active
                  ? "bg-gradient-to-r from-[#D4AF37] to-[#F9D13E] text-black border-[#F9D13E] shadow-md shadow-[#D4AF37]/20"
                  : "bg-zinc-950/80 text-zinc-300 border-zinc-800 hover:border-[#D4AF37]/40 hover:text-white"
              }`}
            >
              <span className="inline-flex items-center gap-1.5 truncate">
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </span>
              <span
                className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold shrink-0 ${
                  active
                    ? "bg-black/20 text-black"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {categoryCounts[tab.id]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Filtro de Janela Temporal + Resumo Elástico de Volume Pago */}
      <div className="space-y-2.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {PERIOD_OPTIONS.map((p) => {
            const active = selectedPeriod === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedPeriod(p.id);
                  if (p.id !== "1d" && hasMoreHistory) {
                    void loadOlder(360_000n);
                  }
                }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                  active
                    ? "bg-[#F9D13E] text-black"
                    : "bg-zinc-900/90 text-zinc-400 hover:text-white border border-zinc-800"
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {periodVolumeByToken.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            {periodVolumeByToken.map(([symbol, total]) => {
              const formattedTotal = total.toLocaleString("en-US", {
                maximumFractionDigits: 4,
              });
              return (
                <div
                  key={symbol}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900/90 border border-[#D4AF37]/25"
                >
                  <Sparkles className="w-3 h-3 text-[#F9D13E] shrink-0" />
                  <span className="text-[10px] text-zinc-400">Pago:</span>
                  <span
                    className={`font-mono font-bold text-white tabular-nums whitespace-nowrap ${getElasticBadgeNumberSize(
                      formattedTotal
                    )}`}
                  >
                    {formattedTotal}{" "}
                    <span className="text-[#F9D13E]">{symbol}</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Estados de Carregamento / Erro / Lista */}
      {isLoading ? (
        <div className="py-12 text-center text-xs font-mono text-zinc-400">
          Sincronizando resgates on-chain da BNB Smart Chain...
        </div>
      ) : error ? (
        <div className="py-10 text-center text-xs font-mono text-red-400">
          {error}
        </div>
      ) : filteredClaims.length === 0 ? (
        <div className="py-12 text-center space-y-3">
          <p className="text-xs font-mono text-zinc-400">
            Nenhum resgate encontrado para este filtro na janela atual.
          </p>
          {hasMoreHistory && (
            <button
              type="button"
              onClick={() => loadOlder(360_000n)}
              disabled={isLoadingOlder}
              className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 border border-[#D4AF37]/40 text-[#F9D13E] hover:bg-[#D4AF37]/10 transition disabled:opacity-50 cursor-pointer"
            >
              {isLoadingOlder
                ? "Buscando blocos anteriores..."
                : "Carregar blocos mais antigos"}
            </button>
          )}
        </div>
      ) : (
        <>
          {/* VISUALIZAÇÃO MOBILE (< md): CARTÕES RESPONSIVOS SEM CORTE HORIZONTAL */}
          <div className="md:hidden space-y-2.5 max-h-[520px] overflow-y-auto">
            {filteredClaims.map((item) => {
              const amountStr = `+${item.amount.toLocaleString("en-US", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 6,
              })}`;

              return (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl bg-zinc-950/80 border border-zinc-800/90 space-y-2"
                >
                  {/* Topo do Cartão: Origem + Valor Elástico */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-md border text-[10px] font-bold whitespace-nowrap ${getCategoryBadgeStyle(
                        item.category
                      )}`}
                    >
                      {item.categoryLabel}
                    </span>

                    <div
                      className={`font-mono font-black text-white tabular-nums whitespace-nowrap ${getElasticPrimaryNumberSize(
                        `${amountStr} ${item.tokenSymbol}`
                      )}`}
                    >
                      {amountStr}{" "}
                      <span className="text-[10px] font-semibold text-[#F9D13E]">
                        {item.tokenSymbol}
                      </span>
                    </div>
                  </div>

                  {/* Meio: Pool Tag + Beneficiário */}
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                    <span className="text-zinc-400 truncate">
                      {item.poolTag}
                    </span>
                    <a
                      href={`https://bscscan.com/address/${item.user}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-zinc-200 hover:text-[#F9D13E] transition shrink-0"
                    >
                      Para: {shortenAddress(item.user)}
                    </a>
                  </div>

                  {/* Rodapé: Coletor + Tempo + Link Tx */}
                  <div className="pt-1.5 border-t border-zinc-800/70 flex items-center justify-between gap-2 text-[10px] font-mono text-zinc-400">
                    <a
                      href={`https://bscscan.com/address/${item.source}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-zinc-200 transition truncate"
                    >
                      Coletor: {shortenAddress(item.source)}
                    </a>

                    <div className="inline-flex items-center gap-2 shrink-0">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatRelativeTime(item.timestamp)}
                      </span>
                      <a
                        href={`https://bscscan.com/tx/${item.transactionHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Ver transação no BscScan"
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-zinc-900 border border-zinc-700 text-[#F9D13E]"
                      >
                        <span>Tx</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* VISUALIZAÇÃO DESKTOP (>= md): TABELA COMPLETA */}
          <div className="hidden md:block overflow-x-auto rounded-xl border border-zinc-800/80 bg-zinc-950/60">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-zinc-800/90 text-[11px] uppercase tracking-wider text-zinc-400 bg-zinc-900/50">
                  <th className="py-3 px-4">Origem</th>
                  <th className="py-3 px-4">Beneficiário</th>
                  <th className="py-3 px-4">Valor Pago</th>
                  <th className="py-3 px-4">Coletor</th>
                  <th className="py-3 px-4 text-right">Tempo / Tx</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-xs">
                {filteredClaims.map((item) => {
                  const desktopAmt = `+${item.amount.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 6,
                  })}`;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-flex items-center w-fit px-2 py-0.5 rounded-md border text-[11px] font-semibold ${getCategoryBadgeStyle(
                              item.category
                            )}`}
                          >
                            {item.categoryLabel}
                          </span>
                          <span className="text-[11px] text-zinc-400">
                            {item.poolTag}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono text-zinc-200">
                        <a
                          href={`https://bscscan.com/address/${item.user}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-[#F9D13E] transition"
                        >
                          {shortenAddress(item.user)}
                        </a>
                      </td>

                      <td className="py-3 px-4">
                        <span
                          className={`font-bold text-white font-mono tabular-nums whitespace-nowrap ${getElasticPrimaryNumberSize(
                            desktopAmt
                          )}`}
                        >
                          {desktopAmt}
                        </span>{" "}
                        <span className="font-semibold text-[#F9D13E]">
                          {item.tokenSymbol}
                        </span>
                      </td>

                      <td className="py-3 px-4 font-mono text-zinc-400">
                        <a
                          href={`https://bscscan.com/address/${item.source}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:text-zinc-200 transition"
                        >
                          {shortenAddress(item.source)}
                        </a>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center justify-end gap-2">
                          <span className="inline-flex items-center gap-1 text-zinc-400">
                            <Clock className="w-3 h-3" />
                            {formatRelativeTime(item.timestamp)}
                          </span>
                          <a
                            href={`https://bscscan.com/tx/${item.transactionHash}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Ver transação no BscScan"
                            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-[#F9D13E] hover:border-[#D4AF37]/50 transition"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {hasMoreHistory && (
            <div className="pt-2 text-center">
              <button
                type="button"
                onClick={() => loadOlder(180_000n)}
                disabled={isLoadingOlder}
                className="px-4 py-1.5 rounded-lg text-xs font-medium bg-zinc-900 text-zinc-300 hover:text-[#F9D13E] border border-zinc-800 hover:border-[#D4AF37]/40 transition disabled:opacity-50 cursor-pointer"
              >
                {isLoadingOlder
                  ? "Carregando mais histórico..."
                  : "Carregar mais resgates anteriores"}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}