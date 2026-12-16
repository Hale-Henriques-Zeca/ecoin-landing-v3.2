"use client";

import React from "react";
import { motion } from "framer-motion";
import { useECoinPrice } from "./hooks/useECoinPrice";
import {
  formatSubscriptPrice,
  getElasticHeroPriceSize,
} from "./utils/formatPrice";
import { TrendingUp, TrendingDown, Minus, Zap } from "lucide-react";

export const PricePanel: React.FC = () => {
  const { price, change24h, isLoading } = useECoinPrice();
  const isPositive = change24h > 0;
  const isNegative = change24h < 0;

  const subPrice = formatSubscriptPrice(price);
  const priceSizeClass = getElasticHeroPriceSize(`$${subPrice.plain}`);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative p-6 md:p-8 rounded-3xl bg-gradient-to-br from-zinc-900/95 via-black/95 to-zinc-950/95 border border-[#D4AF37]/30 shadow-[0_0_40px_rgba(212,175,55,0.12)] backdrop-blur-xl overflow-hidden group"
    >
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-70 group-hover:opacity-100 transition-opacity" />
      <div className="absolute -right-20 -bottom-20 w-48 h-48 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <span className="p-1.5 rounded-lg bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
              <Zap size={14} className="animate-pulse" />
            </span>
            <span className="text-xs font-mono uppercase tracking-[0.25em] text-gray-400">
              E-Coin Price Real-Time
            </span>
          </div>

          <div
            className={`${priceSizeClass} font-black text-white tracking-tight font-mono drop-shadow-md leading-none flex items-baseline gap-2 flex-wrap`}
          >
            {isLoading ? (
              <span>A sincronizar...</span>
            ) : subPrice.isSubscript ? (
              <span>
                ${subPrice.prefix}
                <sub className="text-[0.62em] text-[#D4AF37] font-extrabold mx-[1px]">
                  {subPrice.zeros}
                </sub>
                {subPrice.digits}
              </span>
            ) : (
              <span>${subPrice.plain}</span>
            )}
            <span className="text-base md:text-2xl text-[#D4AF37] font-sans font-semibold">
              USD
            </span>
          </div>

          {!isLoading && price > 0 && (
            <p className="text-[11px] font-mono text-gray-500 mt-1.5">
              Cotação exata: ${price.toFixed(8)} USDT
            </p>
          )}
        </div>

        {/* Badge de variação 24h */}
        <div className="flex items-center shrink-0">
          <div
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl border text-sm md:text-base font-mono font-bold shadow-lg ${
              isNegative
                ? "bg-rose-500/10 text-rose-400 border-rose-500/30 shadow-rose-500/10"
                : isPositive
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-emerald-500/10"
                : "bg-white/5 text-gray-300 border-white/15"
            }`}
          >
            {isNegative ? (
              <TrendingDown size={18} />
            ) : isPositive ? (
              <TrendingUp size={18} />
            ) : (
              <Minus size={18} />
            )}
            <span>
              {isPositive ? "+" : ""}
              {change24h.toFixed(2)}%
            </span>
            <span className="text-xs font-normal text-gray-400 ml-1">
              (24h)
            </span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default PricePanel;