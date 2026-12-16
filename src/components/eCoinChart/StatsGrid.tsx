"use client";

import React from "react";
import { useMarketData } from "./hooks/useMarketData";
import { NETWORK } from "./constants";
import {
  formatCompactNumber,
  getElasticCardTextSize,
} from "./utils/formatPrice";

export const StatsGrid: React.FC = () => {
  const {
    marketCap,
    volume,
    liquidity,
    supply,
    buys24h,
    sells24h,
    buyVolume24h,
    sellVolume24h,
    lastUpdate,
    isLoading,
  } = useMarketData();

  const marketCapStr = isLoading ? "..." : formatCompactNumber(marketCap, "$");
  const liquidityStr = isLoading ? "..." : formatCompactNumber(liquidity, "$");
  const supplyStr = isLoading ? "..." : `${formatCompactNumber(supply)} E-Coin`;
  const volumeStr = isLoading ? "..." : formatCompactNumber(volume, "$");

  const totalTrades = buys24h + sells24h;
  const buyPct = totalTrades > 0 ? (buys24h / totalTrades) * 100 : 50;

  return (
    <div className="space-y-4 my-4">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        <div className="p-4 bg-zinc-900/90 border border-[#D4AF37]/20 rounded-2xl shadow-xl backdrop-blur-md min-w-0 overflow-hidden">
          <p className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1 truncate">
            Market Cap / FDV
          </p>
          <p
            title={`$${marketCap.toLocaleString("en-US", {
              maximumFractionDigits: 2,
            })}`}
            className={`${getElasticCardTextSize(
              marketCapStr
            )} font-bold text-white font-mono tabular-nums truncate transition-all duration-150`}
          >
            {marketCapStr}
          </p>
        </div>

        <div className="p-4 bg-zinc-900/90 border border-[#D4AF37]/20 rounded-2xl shadow-xl backdrop-blur-md min-w-0 overflow-hidden">
          <p className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1 truncate">
            Liquidez Pool
          </p>
          <p
            title={`$${liquidity.toLocaleString("en-US", {
              maximumFractionDigits: 2,
            })}`}
            className={`${getElasticCardTextSize(
              liquidityStr
            )} font-bold text-white font-mono tabular-nums truncate transition-all duration-150`}
          >
            {liquidityStr}
          </p>
        </div>

        <div className="p-4 bg-zinc-900/90 border border-[#D4AF37]/20 rounded-2xl shadow-xl backdrop-blur-md min-w-0 overflow-hidden">
          <p className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1 truncate">
            Total Supply
          </p>
          <p
            title={supply.toLocaleString("en-US")}
            className={`${getElasticCardTextSize(
              supplyStr
            )} font-bold text-white font-mono tabular-nums truncate transition-all duration-150`}
          >
            {supplyStr}
          </p>
        </div>

        <div className="p-4 bg-zinc-900/90 border border-[#D4AF37]/20 rounded-2xl shadow-xl backdrop-blur-md min-w-0 overflow-hidden">
          <p className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1 truncate">
            Volume (24h)
          </p>
          <p
            className={`${getElasticCardTextSize(
              volumeStr
            )} font-bold text-white font-mono tabular-nums truncate transition-all duration-150`}
          >
            {volumeStr}
          </p>
        </div>

        <div className="p-4 bg-zinc-900/90 border border-[#D4AF37]/20 rounded-2xl shadow-xl backdrop-blur-md min-w-0 overflow-hidden">
          <p className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1 truncate">
            Last Update
          </p>
          <p className="text-[clamp(0.85rem,1.8vw,1rem)] font-bold text-[#D4AF37] font-mono tabular-nums truncate">
            {lastUpdate}
          </p>
        </div>

        <div className="p-4 bg-zinc-900/90 border border-[#D4AF37]/20 rounded-2xl shadow-xl backdrop-blur-md min-w-0 overflow-hidden">
          <p className="text-[11px] font-mono uppercase tracking-wider text-gray-400 mb-1 truncate">
            Network
          </p>
          <p className="text-[clamp(0.85rem,1.8vw,1rem)] font-bold text-emerald-400 font-mono truncate">
            {NETWORK}
          </p>
        </div>
      </div>

      {/* Barra de Atividade DEX (Compras vs Vendas 24h) estilo Trust Wallet */}
      <div className="p-4 bg-zinc-900/80 border border-white/10 rounded-2xl space-y-2.5">
        <div className="flex items-center justify-between text-xs font-mono">
          <span className="text-emerald-400 font-bold">
            {buys24h} Compras ({formatCompactNumber(buyVolume24h, "$")})
          </span>
          <span className="text-[10px] uppercase tracking-widest text-gray-500">
            DEX Trades 24h
          </span>
          <span className="text-rose-400 font-bold">
            {sells24h} Vendas ({formatCompactNumber(sellVolume24h, "$")})
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-rose-500/30 overflow-hidden flex">
          <div
            className="h-full bg-emerald-400 transition-all duration-700"
            style={{ width: `${buyPct}%` }}
          />
          <div
            className="h-full bg-rose-500 transition-all duration-700"
            style={{ width: `${100 - buyPct}%` }}
          />
        </div>
      </div>
    </div>
  );
};

export default StatsGrid;