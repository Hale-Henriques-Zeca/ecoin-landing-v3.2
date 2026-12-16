"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { formatUnits } from "viem";
import { useDexWallet } from "@/contexts/DexWalletContext";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import { currencies } from "@/data/currencies";
import CurrencyDropdown from "@/components/CurrencyDropdown";
import {
  Eye,
  EyeOff,
  TrendingUp,
  TrendingDown,
  Minus,
  ArrowUpRight,
  ArrowDownLeft,
  Repeat,
  PieChart,
  Share2,
  RefreshCw,
  Sparkles,
  Wallet,
  ShieldCheck,
} from "lucide-react";

type Timeframe = "7D" | "1M" | "3M" | "1A";

interface EcoinWalletDashboardProps {
  fiatCurrency?: string;
}

interface PriceSnapshot {
  prices: Record<string, number>;
  timestamp: number;
}

const SNAPSHOT_STORAGE_PREFIX = "ekd_wallet_price_ref_v1";
const CURRENCY_STORAGE_KEY = "epay_agent_local_currency";

function formatSignedUsd(delta: number): string {
  const abs = Math.abs(delta);
  const sign = delta > 0 ? "+" : delta < 0 ? "-" : "";
  if (abs === 0) return "$0.00";
  if (abs < 0.0001) return `${sign}$${abs.toFixed(6)}`;
  if (abs < 0.01) return `${sign}$${abs.toFixed(6).replace(/0+$/, "")}`;
  return `${sign}$${abs.toFixed(2)}`;
}

function formatSignedPercent(pct: number): string {
  const sign = pct > 0 ? "+" : pct < 0 ? "-" : "";
  return `${sign}${Math.abs(pct).toFixed(2)}%`;
}

export default function EcoinWalletDashboard({
  fiatCurrency: initialFiatCurrency = "USD",
}: EcoinWalletDashboardProps) {
  const {
    balances,
    hideBalance,
    toggleHideBalance,
    refresh,
    isLoading,
    address,
    isConnected,
  } = useDexWallet();

  // Estado e persistência da moeda local escolhida pelo utilizador (sincronizado com o ecossistema)
  const [fiatCurrency, setFiatCurrency] = useState<string>(initialFiatCurrency);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (saved && currencies.some((c) => c.code === saved)) {
        setFiatCurrency(saved);
      }
    } catch {
      // ignora em SSR
    }
  }, []);

  const handleCurrencyChange = useCallback((newCode: string) => {
    setFiatCurrency(newCode);
    try {
      localStorage.setItem(CURRENCY_STORAGE_KEY, newCode);
    } catch {
      // ignora
    }
  }, []);

  const {
    ecoinPriceUsd,
    eusdPriceUsd,
    usdtPriceUsd,
    bnbPriceUsd,
    fiatPerUsd: liveFiatPerUsd,
    loadingRates,
  } = useEpayLiveRates(fiatCurrency);

  const effectiveFiatPerUsd = useMemo(() => {
    if (fiatCurrency === "USD") return 1;
    if (Number.isFinite(liveFiatPerUsd) && liveFiatPerUsd > 0) {
      return liveFiatPerUsd;
    }
    return 1;
  }, [fiatCurrency, liveFiatPerUsd]);

  const selectedCurrencyMeta = useMemo(
    () => currencies.find((c) => c.code === fiatCurrency) || currencies[0],
    [fiatCurrency]
  );

  const [selectedTimeframe, setSelectedTimeframe] = useState<Timeframe>("7D");
  const [activeTab, setActiveTab] = useState<"portfolio" | "bots">("portfolio");

  // Referência de preços persistida por timeframe (para variação real estilo Web3 Wallet)
  const [baselinePrices, setBaselinePrices] = useState<Record<string, number>>({});
  // Histórico ao vivo da sessão para desenhar a curva SVG dinâmica
  const [portfolioHistory, setPortfolioHistory] = useState<number[]>([]);
  const lastRecordedRef = useRef<number>(0);

  // Preços atuais vindos do oráculo
  const livePrices = useMemo(
    () => ({
      "E-Coin": Number(ecoinPriceUsd) || 0,
      "E-USD": Number(eusdPriceUsd) || 0,
      USDT: Number(usdtPriceUsd) || 0,
      BNB: Number(bnbPriceUsd) || 0,
    }),
    [ecoinPriceUsd, eusdPriceUsd, usdtPriceUsd, bnbPriceUsd]
  );

  // Carrega ou inicializa a referência de preço para o timeframe selecionado
  useEffect(() => {
    const hasValidPrices =
      livePrices["E-Coin"] > 0 ||
      livePrices.USDT > 0 ||
      livePrices.BNB > 0;

    if (!hasValidPrices || typeof window === "undefined") return;

    const storageKey = `${SNAPSHOT_STORAGE_PREFIX}:${selectedTimeframe}`;
    const maxAgeMs: Record<Timeframe, number> = {
      "7D": 7 * 24 * 60 * 60 * 1000,
      "1M": 30 * 24 * 60 * 60 * 1000,
      "3M": 90 * 24 * 60 * 60 * 1000,
      "1A": 365 * 24 * 60 * 60 * 1000,
    };

    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed: PriceSnapshot = JSON.parse(raw);
        const isExpired = Date.now() - parsed.timestamp > maxAgeMs[selectedTimeframe];
        if (!isExpired && parsed.prices) {
          setBaselinePrices(parsed.prices);
          return;
        }
      }

      const freshSnapshot: PriceSnapshot = {
        prices: livePrices,
        timestamp: Date.now(),
      };
      localStorage.setItem(storageKey, JSON.stringify(freshSnapshot));
      setBaselinePrices(livePrices);
    } catch {
      setBaselinePrices(livePrices);
    }
  }, [selectedTimeframe, livePrices]);

  // Definição dos 4 tokens oficiais com preços, variações reais e conversão na moeda local
  const tokens = useMemo(() => {
    const rawTokens = [
      {
        name: "eCoin",
        symbol: "E-Coin",
        balance: balances.ecoin,
        decimals: 18,
        icon: "/crypto/ecoin1.png",
        price: livePrices["E-Coin"],
        priceDecimals: 6,
        color: "#D4AF37", // Ouro VIP
      },
      {
        name: "eDollar",
        symbol: "E-USD",
        balance: balances.eusd,
        decimals: 18,
        icon: "/crypto/edollar.png",
        price: livePrices["E-USD"],
        priceDecimals: 2,
        color: "#00FF9C", // Verde Esmeralda
      },
      {
        name: "USDT",
        symbol: "USDT",
        balance: balances.usdt,
        decimals: 18,
        icon: "/crypto/usdt2.png",
        price: livePrices.USDT,
        priceDecimals: 4,
        color: "#00E5FF", // Ciano Neon
      },
      {
        name: "BNB",
        symbol: "BNB",
        balance: balances.bnb,
        decimals: 18,
        icon: "/crypto/bnb1.png",
        price: livePrices.BNB,
        priceDecimals: 2,
        color: "#F0B90B", // Amarelo Binance
      },
    ];

    return rawTokens.map((t) => {
      const amount = Number(formatUnits(t.balance, t.decimals));
      const valueUsd = amount * t.price;
      const valueLocal = valueUsd * effectiveFiatPerUsd;

      const refPrice =
        baselinePrices[t.symbol] && baselinePrices[t.symbol] > 0
          ? baselinePrices[t.symbol]
          : t.price;

      const priceDiff = t.price - refPrice;
      const pctChange = refPrice > 0 ? (priceDiff / refPrice) * 100 : 0;
      const valueDeltaUsd = amount * priceDiff;

      return {
        ...t,
        amount,
        valueUsd,
        valueLocal,
        pctChange,
        valueDeltaUsd,
      };
    });
  }, [balances, livePrices, baselinePrices, effectiveFiatPerUsd]);

  // Total atual em USD e variação total real da carteira
  const { totalUSD, totalDeltaUSD, totalDeltaPct } = useMemo(() => {
    const currentTotal = tokens.reduce((sum, t) => sum + t.valueUsd, 0);
    const deltaTotal = tokens.reduce((sum, t) => sum + t.valueDeltaUsd, 0);
    const previousTotal = currentTotal - deltaTotal;
    const pctTotal =
      previousTotal > 0 ? (deltaTotal / previousTotal) * 100 : 0;

    return {
      totalUSD: currentTotal,
      totalDeltaUSD: deltaTotal,
      totalDeltaPct: pctTotal,
    };
  }, [tokens]);

  const totalLocal = totalUSD * effectiveFiatPerUsd;

  // Regista pontos reais do valor do portfólio para a curva SVG dinâmica
  useEffect(() => {
    if (totalUSD <= 0) return;
    if (Math.abs(totalUSD - lastRecordedRef.current) < 1e-8 && portfolioHistory.length > 0) {
      return;
    }
    lastRecordedRef.current = totalUSD;
    setPortfolioHistory((prev) => [...prev.slice(-23), totalUSD]);
  }, [totalUSD, portfolioHistory.length]);

  // Direção global (alta = verde, baixa = vermelho, estável = neutro)
  const isUp = totalDeltaUSD > 0.000001;
  const isDown = totalDeltaUSD < -0.000001;
  const trendColor = isDown ? "#F43F5E" : isUp ? "#00FF9C" : "#9CA3AF";

  // Gera path SVG suave baseado nos pontos reais da carteira
  const { chartLinePath, chartAreaPath, lastPoint } = useMemo(() => {
    const points =
      portfolioHistory.length >= 2
        ? portfolioHistory
        : [totalUSD - totalDeltaUSD, totalUSD];

    const minVal = Math.min(...points);
    const maxVal = Math.max(...points);
    const span = maxVal - minVal;

    const coords = points.map((val, idx) => {
      const x =
        points.length === 1 ? 380 : (idx / (points.length - 1)) * 380;
      const normalized = span > 0 ? (val - minVal) / span : 0.5;
      const y = 82 - normalized * 64; // margem superior 18, inferior 82
      return { x, y };
    });

    const line = coords
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(" ");

    const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)},100 L 0,100 Z`;

    return {
      chartLinePath: line,
      chartAreaPath: area,
      lastPoint: coords[coords.length - 1],
    };
  }, [portfolioHistory, totalUSD, totalDeltaUSD]);

  const handleResetBaseline = () => {
    if (typeof window !== "undefined") {
      const storageKey = `${SNAPSHOT_STORAGE_PREFIX}:${selectedTimeframe}`;
      localStorage.setItem(
        storageKey,
        JSON.stringify({ prices: livePrices, timestamp: Date.now() })
      );
      setBaselinePrices(livePrices);
    }
    refresh();
  };

  return (
    <div
      translate="no"
      data-no-translate="true"
      className="notranslate w-full max-w-2xl mx-auto bg-[#0B0E14] text-white rounded-3xl border border-[#D4AF37]/20 p-5 md:p-7 shadow-[0_0_50px_rgba(0,0,0,0.8)] relative overflow-hidden select-none"
    >
      {/* Luzes de Fundo Cinemáticas */}
      <div className="absolute top-0 right-0 w-72 h-72 bg-[#D4AF37]/5 rounded-full blur-3xl pointer-events-none" />
      <div
        className="absolute bottom-0 left-0 w-72 h-72 rounded-full blur-3xl pointer-events-none transition-colors duration-700"
        style={{
          backgroundColor: isDown
            ? "rgba(244, 63, 94, 0.06)"
            : "rgba(0, 255, 156, 0.05)",
        }}
      />

      {/* HEADER DE ABAS ESTILO BINANCE + SELETOR DE MOEDA LOCAL */}
      <div className="flex flex-wrap justify-between items-center gap-3 pb-4 border-b border-gray-800/80 mb-6 relative z-20">
        <div className="flex gap-5 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("portfolio")}
            className={`relative pb-2 transition-colors cursor-pointer ${
              activeTab === "portfolio"
                ? "text-white"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Portfólio
            {activeTab === "portfolio" && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D4AF37] rounded-full"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("bots")}
            className={`relative pb-2 transition-colors cursor-pointer ${
              activeTab === "bots"
                ? "text-white"
                : "text-gray-500 hover:text-gray-300"
            }`}
          >
            Bots em tempo real
            {activeTab === "bots" && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#D4AF37] rounded-full"
              />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isConnected && address && (
            <span className="hidden sm:inline-block text-[10px] font-mono text-gray-400 bg-white/5 px-2.5 py-1 rounded-lg border border-gray-800">
              {address.slice(0, 6)}...{address.slice(-4)}
            </span>
          )}

          <CurrencyDropdown
            value={fiatCurrency}
            onChange={handleCurrencyChange}
          />

          <button
            type="button"
            onClick={refresh}
            className="p-2 text-gray-400 hover:text-[#D4AF37] hover:bg-white/5 rounded-full transition cursor-pointer"
            title="Atualizar Saldos On-Chain"
          >
            <RefreshCw
              className={`w-4 h-4 ${
                isLoading || loadingRates ? "animate-spin text-[#D4AF37]" : ""
              }`}
            />
          </button>

          <button
            type="button"
            onClick={toggleHideBalance}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-full transition cursor-pointer"
            title={hideBalance ? "Mostrar Saldos" : "Ocultar Saldos"}
          >
            {hideBalance ? (
              <EyeOff className="w-4 h-4" />
            ) : (
              <Eye className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* RESUMO DO VALOR TOTAL EM USD, MOEDA LOCAL & VARIAÇÃO AO VIVO */}
      <div className="space-y-2 mb-6 relative z-10">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-400 font-semibold tracking-wider uppercase">
          <div className="flex items-center gap-2">
            <Wallet className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>
              Valor Total ({selectedCurrencyMeta?.name || fiatCurrency})
            </span>
          </div>
          <span className="text-[10px] font-mono text-gray-500 normal-case">
            1 USD = {effectiveFiatPerUsd.toFixed(2)} {fiatCurrency}
          </span>
        </div>

        <div className="flex flex-wrap items-baseline gap-3">
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight">
            {hideBalance ? "••••••••" : `$${totalUSD.toFixed(2)}`}
          </h1>
          <span className="text-xs text-gray-500 font-mono">USD</span>
          {!hideBalance && (
            <span className="text-xs md:text-sm font-black text-[#D4AF37] bg-[#D4AF37]/10 border border-[#D4AF37]/25 px-3 py-1 rounded-full font-mono">
              {loadingRates
                ? "..."
                : `≈ ${totalLocal.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })} ${fiatCurrency}`}
            </span>
          )}
        </div>

        {/* Variação Live estilo Wallet (Seta + Valor USD + Percentagem) */}
        <div className="flex items-center gap-2 pt-1">
          <span
            onClick={handleResetBaseline}
            title="Clique para recalibrar ponto de referência"
            className="text-xs text-gray-400 border-b border-dashed border-gray-600 cursor-pointer hover:text-white transition"
          >
            Variação ao vivo ({selectedTimeframe})
          </span>
          <Share2 className="w-3 h-3 text-gray-500 cursor-pointer hover:text-white transition" />
        </div>

        <div
          className={`flex items-center gap-2 text-sm font-bold transition-colors ${
            isDown
              ? "text-rose-400"
              : isUp
              ? "text-[#00FF9C]"
              : "text-gray-400"
          }`}
        >
          {isDown ? (
            <TrendingDown className="w-4 h-4 shrink-0" />
          ) : isUp ? (
            <TrendingUp className="w-4 h-4 shrink-0" />
          ) : (
            <Minus className="w-4 h-4 shrink-0" />
          )}

          <span className="font-mono">
            {hideBalance ? "••••" : formatSignedUsd(totalDeltaUSD)}
          </span>

          <span
            className={`text-xs font-mono px-2 py-0.5 rounded-full border ${
              isDown
                ? "bg-rose-500/10 border-rose-500/25 text-rose-400"
                : isUp
                ? "bg-[#00FF9C]/10 border-[#00FF9C]/20 text-[#00FF9C]"
                : "bg-white/5 border-white/10 text-gray-400"
            }`}
          >
            {hideBalance ? "••••" : `(${formatSignedPercent(totalDeltaPct)})`}
          </span>
        </div>
      </div>

      {/* GRÁFICO VECTORIAL DINÂMICO DE TENDÊNCIA */}
      <div className="relative w-full h-28 my-4">
        <svg
          className="w-full h-full overflow-visible"
          viewBox="0 0 400 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="chartGradientDynamic" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={trendColor} stopOpacity="0.3" />
              <stop offset="100%" stopColor={trendColor} stopOpacity="0.0" />
            </linearGradient>
          </defs>

          <path d={chartAreaPath} fill="url(#chartGradientDynamic)" />

          <motion.path
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 1.2, ease: "easeInOut" }}
            d={chartLinePath}
            fill="none"
            stroke={trendColor}
            strokeWidth="3"
            strokeLinecap="round"
          />

          <g transform={`translate(${lastPoint.x}, ${lastPoint.y})`}>
            <circle
              r="6"
              fill={trendColor}
              className="animate-ping opacity-75"
            />
            <circle
              r="4"
              fill={trendColor}
              stroke="#0B0E14"
              strokeWidth="2"
            />
          </g>
        </svg>

        <div className="flex justify-between items-center text-[10px] text-gray-500 font-mono mt-1 px-1">
          <span className="bg-black/40 px-1.5 py-0.5 rounded border border-gray-800">
            1 E-Coin = ${ecoinPriceUsd.toFixed(6)}
          </span>
          <span className="bg-black/40 px-1.5 py-0.5 rounded border border-gray-800">
            1 BNB = ${bnbPriceUsd.toFixed(2)}
          </span>
        </div>
      </div>

      {/* SELETOR DE TIMEFRAME (7D, 1M, 3M, 1A) */}
      <div className="grid grid-cols-4 gap-2 bg-[#121820] p-1 rounded-xl border border-gray-800 mb-8">
        {(["7D", "1M", "3M", "1A"] as Timeframe[]).map((tf) => (
          <button
            key={tf}
            type="button"
            onClick={() => setSelectedTimeframe(tf)}
            className={`py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
              selectedTimeframe === tf
                ? "bg-[#1E2632] text-white shadow-md border border-gray-700"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            {tf === "7D"
              ? "7 D"
              : tf === "1M"
              ? "1 M"
              : tf === "3M"
              ? "3 M"
              : "1 A"}
          </button>
        ))}
      </div>

      {/* SEÇÃO DE ALOCAÇÃO DE ATIVOS (DONUT CHART & BREAKDOWN) */}
      <div className="space-y-4 mb-8 pt-4 border-t border-gray-800/80">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
            <PieChart className="w-3.5 h-3.5 text-[#D4AF37]" />
            Alocação de ativos
          </h3>
          <Share2 className="w-3.5 h-3.5 text-gray-500 hover:text-white cursor-pointer transition" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-[#121820]/60 p-4 rounded-2xl border border-gray-800">
          {/* Anel Donut Visual SVG */}
          <div className="relative w-36 h-36 mx-auto flex items-center justify-center">
            <svg
              className="w-full h-full transform -rotate-90"
              viewBox="0 0 36 36"
            >
              <path
                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                fill="none"
                stroke="#1B222C"
                strokeWidth="3.8"
              />
              {
                tokens.reduce(
                  (acc, token) => {
                    const pct =
                      totalUSD > 0 ? (token.valueUsd / totalUSD) * 100 : 0;

                    if (pct <= 0) return acc;

                    const strokeDasharray = `${pct} ${100 - pct}`;
                    const strokeDashoffset = acc.offset;

                    acc.rendered.push(
                      <circle
                        key={token.symbol}
                        cx="18"
                        cy="18"
                        r="15.9155"
                        fill="none"
                        stroke={token.color}
                        strokeWidth="3.8"
                        strokeDasharray={strokeDasharray}
                        strokeDashoffset={-strokeDashoffset}
                        className="transition-all duration-1000 ease-out"
                      />
                    );

                    acc.offset += pct;
                    return acc;
                  },
                  { offset: 0, rendered: [] as React.ReactNode[] }
                ).rendered
              }
            </svg>

            <div className="absolute text-center">
              <Sparkles className="w-4 h-4 text-[#D4AF37] mx-auto mb-0.5" />
              <span className="text-[10px] text-gray-400 font-medium block">
                Total Ativos
              </span>
              <span className="text-xs font-bold text-white font-mono">
                {tokens.length}
              </span>
            </div>
          </div>

          {/* Legenda de Alocação em % */}
          <div className="space-y-2">
            {tokens.map((token) => {
              const pct =
                totalUSD > 0
                  ? ((token.valueUsd / totalUSD) * 100).toFixed(2)
                  : "0.00";

              return (
                <div
                  key={token.symbol}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm"
                      style={{ backgroundColor: token.color }}
                    />
                    <span className="text-gray-300 font-medium">
                      {token.name}
                    </span>
                  </div>
                  <span className="font-mono font-bold text-white">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* LISTA PREMIUM DE ATIVOS COM SALDO EM USD, MOEDA LOCAL E VARIAÇÃO REAL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400">
            Seus Ativos
          </h3>
          <span className="text-[10px] font-mono font-bold text-[#D4AF37]">
            Valores em USD & {fiatCurrency}
          </span>
        </div>

        {tokens.map((token, i) => {
          const pct = totalUSD > 0 ? (token.valueUsd / totalUSD) * 100 : 0;
          const tokenUp =
            token.pctChange > 0.0001 || token.valueDeltaUsd > 0.000001;
          const tokenDown =
            token.pctChange < -0.0001 || token.valueDeltaUsd < -0.000001;

          const changeColorClass = tokenDown
            ? "text-rose-400"
            : tokenUp
            ? "text-[#00FF9C]"
            : "text-gray-400";

          return (
            <motion.div
              key={token.symbol}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.06 }}
              className="group relative bg-[#121820]/90 border border-gray-800/80 hover:border-[#D4AF37]/50 rounded-2xl p-4 transition-all duration-200 hover:bg-[#161E28]"
            >
              <div className="flex items-center justify-between gap-3">
                {/* ÍCONE, NOME E COTAÇÃO + % REAL */}
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-10 h-10 shrink-0 rounded-xl bg-black/40 p-1 border border-gray-800 group-hover:border-[#D4AF37]/40 transition">
                    <Image
                      src={token.icon}
                      alt={token.symbol}
                      width={32}
                      height={32}
                      className="rounded-lg object-contain"
                    />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-bold text-white group-hover:text-[#D4AF37] transition truncate">
                        {token.name}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 bg-white/5 text-gray-400 rounded shrink-0">
                        {token.symbol}
                      </span>
                    </div>

                    <div className="text-xs text-gray-400 font-mono mt-0.5 flex items-center gap-1.5">
                      <span>${token.price.toFixed(token.priceDecimals)}</span>
                      <span className={`text-[10px] font-bold ${changeColorClass}`}>
                        {formatSignedPercent(token.pctChange)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* SALDO, VALOR USD, VALOR MOEDA LOCAL E DELTA EM USD */}
                <div className="text-right shrink-0">
                  <div className="text-sm font-bold text-white font-mono">
                    {hideBalance
                      ? "••••"
                      : `$${token.valueUsd.toFixed(
                          token.valueUsd > 0 && token.valueUsd < 1 ? 4 : 2
                        )}`}
                  </div>

                  {/* Equivalente na Moeda Local escolhida */}
                  <div className="text-[11px] font-bold font-mono text-[#D4AF37] mt-0.5">
                    {hideBalance
                      ? "••••"
                      : loadingRates
                      ? "..."
                      : `≈ ${token.valueLocal.toLocaleString("en-US", {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })} ${fiatCurrency}`}
                  </div>

                  <div className="flex items-center justify-end gap-2 text-xs font-mono mt-0.5">
                    <span className="text-gray-400">
                      {hideBalance
                        ? "••••"
                        : `${token.amount.toFixed(
                            token.symbol === "E-Coin" ? 2 : 4
                          )} ${token.symbol}`}
                    </span>
                    <span className={`font-bold ${changeColorClass}`}>
                      {hideBalance
                        ? "••••"
                        : formatSignedUsd(token.valueDeltaUsd)}
                    </span>
                  </div>
                </div>
              </div>

              {/* BARRA DE PROGRESSÃO DE ALOCAÇÃO INDIVIDUAL */}
              <div className="w-full bg-black/40 h-1 rounded-full mt-3 overflow-hidden border border-gray-800/50">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: token.color,
                  }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* BOTÕES DE AÇÃO RÁPIDA VIP */}
      <div className="grid grid-cols-3 gap-3 mt-8 pt-4 border-t border-gray-800/80">
        <Link
          href="https://efte.edenkingdom.org/eFinancialSuite/ePay/agent/deposit"
          className="flex items-center justify-center gap-2 py-3 bg-[#D4AF37] hover:bg-[#b8952d] text-black font-extrabold text-xs rounded-xl transition active:scale-95 shadow-lg shadow-[#D4AF37]/20"
        >
          <ArrowDownLeft className="w-4 h-4" />
          Depositar
        </Link>

        <Link
          href="https://efte.edenkingdom.org/eFinancialSuite/ePay/agent/withdraw"
          className="flex items-center justify-center gap-2 py-3 bg-[#1E2632] hover:bg-[#283242] text-white font-bold text-xs rounded-xl border border-gray-700 transition active:scale-95"
        >
          <ArrowUpRight className="w-4 h-4 text-gray-400" />
          Sacar
        </Link>

        <Link
          href="/buyeCoin"
          className="flex items-center justify-center gap-2 py-3 bg-[#1E2632] hover:bg-[#283242] text-white font-bold text-xs rounded-xl border border-gray-700 transition active:scale-95"
        >
          <Repeat className="w-4 h-4 text-[#00FF9C]" />
          Convert
        </Link>
      </div>

      {/* LEGENDA INFERIOR DE PROTOCOLO SEGURA */}
      <div className="mt-6 text-center text-[10px] text-gray-500 flex items-center justify-center gap-1.5">
        <ShieldCheck className="w-3.5 h-3.5 text-[#00FF9C]" />
        <span>
          Apenas são apresentados os ativos da rede BSC integrados ao ecnTrading
          DEX.
        </span>
      </div>
    </div>
  );
}