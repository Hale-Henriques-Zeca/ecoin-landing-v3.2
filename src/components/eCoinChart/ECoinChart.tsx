"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useCandlestick } from "./hooks/useCandlestick";
import { useECoinPrice } from "./hooks/useECoinPrice";
import { ChartTimeframe } from "./types/candle";
import { formatCompactNumber, formatPrice } from "./utils/formatPrice";
import {
  Activity,
  CandlestickChart,
  LineChart,
  TrendingUp,
} from "lucide-react";

const TIMEFRAMES: ChartTimeframe[] = ["1H", "4H", "1D", "1W", "1M"];

export const ECoinChart: React.FC = () => {
  const [timeframe, setTimeframe] = useState<ChartTimeframe>("1M");
  const [chartType, setChartType] = useState<"candles" | "line">("candles");
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const { candles, isLoadingHistory } = useCandlestick(timeframe);
  const { price: livePrice, dexName } = useECoinPrice();

  const { minPrice, maxPrice, range, priceTicks, maxVolume } = useMemo(() => {
    if (!candles || candles.length === 0) {
      return {
        minPrice: 0,
        maxPrice: 0,
        range: 0,
        priceTicks: [] as number[],
        maxVolume: 0,
      };
    }

    const lows = candles.map((c) => c.low);
    const highs = candles.map((c) => c.high);
    const rawMin = Math.min(...lows);
    const rawMax = Math.max(...highs);

    const span = rawMax - rawMin;
    const padding = span > 0 ? span * 0.14 : rawMax * 0.015 || 0.000001;

    const minP = Math.max(0, rawMin - padding);
    const maxP = rawMax + padding;
    const fullRange = maxP - minP;

    const ticks = [
      maxP,
      minP + fullRange * 0.8,
      minP + fullRange * 0.6,
      minP + fullRange * 0.4,
      minP + fullRange * 0.2,
      minP,
    ];

    const maxVol = Math.max(...candles.map((c) => c.volume || 0), 0);

    return {
      minPrice: minP,
      maxPrice: maxP,
      range: fullRange,
      priceTicks: ticks,
      maxVolume: maxVol,
    };
  }, [candles]);

  // Geometria do SVG estilo TradingView / Trust Wallet
  const svgW = 820;
  const svgH = 340;
  const plotLeft = 12;
  const plotRight = 716;
  const plotTop = 18;
  const plotBottom = 266; // Área principal de preços
  const volTop = 274;     // Área inferior do histograma VOL
  const volBottom = 314;
  const axisBottom = 334;

  const plotW = plotRight - plotLeft;
  const plotH = plotBottom - plotTop;
  const volH = volBottom - volTop;

  const priceToY = (p: number) => {
    if (range <= 0) return plotTop + plotH / 2;
    const ratio = (p - minPrice) / range;
    return plotBottom - Math.min(1, Math.max(0, ratio)) * plotH;
  };

  const activeCandle =
    hoverIndex !== null && candles[hoverIndex]
      ? candles[hoverIndex]
      : candles[candles.length - 1];

  const currentPrice =
    livePrice > 0 ? livePrice : candles[candles.length - 1]?.close || 0;
  const currentPriceY = priceToY(currentPrice);

  // Índices de datas no eixo X
  const xLabelIndices = useMemo(() => {
    if (candles.length <= 1) return [0];
    const count = Math.min(5, candles.length);
    const step = (candles.length - 1) / (count - 1);
    return Array.from({ length: count }, (_, i) => Math.round(i * step));
  }, [candles.length]);

  const formatAxisDate = (ts: number) => {
    const d = new Date(ts);
    if (timeframe === "1H" || timeframe === "4H") {
      return d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    }
    return d.toLocaleDateString([], { day: "2-digit", month: "short" });
  };

  // Path para o modo Linha / Área
  const { linePath, areaPath } = useMemo(() => {
    if (candles.length === 0) return { linePath: "", areaPath: "" };
    const slotW = plotW / candles.length;
    const pts = candles.map((c, idx) => ({
      x: plotLeft + idx * slotW + slotW / 2,
      y: priceToY(c.close),
    }));
    const line = pts
      .map((pt, i) => `${i === 0 ? "M" : "L"} ${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
      .join(" ");
    const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)},${plotBottom} L ${pts[0].x.toFixed(1)},${plotBottom} Z`;
    return { linePath: line, areaPath: area };
  }, [candles, plotW, plotLeft, plotBottom, range, minPrice]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full bg-gradient-to-br from-zinc-900/95 via-black/95 to-zinc-950/95 rounded-3xl p-4 sm:p-6 md:p-7 border border-[#D4AF37]/30 shadow-[0_0_40px_rgba(212,175,55,0.12)] backdrop-blur-xl relative overflow-hidden select-none"
    >
      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent opacity-70" />

      {/* CABEÇALHO DO GRÁFICO + TELEMETRIA OHLCV AO VIVO */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/20">
            <Activity size={18} className="animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base md:text-lg font-bold text-white tracking-tight">
                E-Coin / USDT
              </h3>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 text-gray-400 border border-white/10 uppercase">
                {dexName}
              </span>
            </div>

            {/* Barra OHLCV estilo TradingView */}
            {activeCandle ? (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono mt-1">
                <span className="text-gray-400">
                  O{" "}
                  <strong className="text-white">
                    {formatPrice(activeCandle.open)}
                  </strong>
                </span>
                <span className="text-gray-400">
                  H{" "}
                  <strong className="text-emerald-400">
                    {formatPrice(activeCandle.high)}
                  </strong>
                </span>
                <span className="text-gray-400">
                  L{" "}
                  <strong className="text-rose-400">
                    {formatPrice(activeCandle.low)}
                  </strong>
                </span>
                <span className="text-gray-400">
                  C{" "}
                  <strong
                    className={
                      activeCandle.close >= activeCandle.open
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }
                  >
                    {formatPrice(activeCandle.close)}
                  </strong>
                </span>
                <span className="text-gray-400">
                  VOL{" "}
                  <strong className="text-[#D4AF37]">
                    {formatCompactNumber(activeCandle.volume, "$")}
                  </strong>
                </span>
              </div>
            ) : (
              <p className="text-xs text-gray-500 font-mono">
                Sincronizando histórico DEX...
              </p>
            )}
          </div>
        </div>

        {/* Badge Live Sync */}
        <div className="flex items-center gap-2 self-start lg:self-auto">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-mono">
            <TrendingUp size={13} />
            <span>Live DEX Feed</span>
          </span>
        </div>
      </div>

      {/* CANVAS SVG PROFISSIONAL ESTILO TRUST WALLET */}
      <div className="relative z-10 w-full bg-[#070A10] rounded-2xl border border-white/10 overflow-hidden">
        {isLoadingHistory && candles.length === 0 ? (
          <div className="h-[340px] flex items-center justify-center text-xs font-mono text-gray-400 animate-pulse">
            A carregar velas históricas da E-Coin na BNB Smart Chain...
          </div>
        ) : candles.length === 0 ? (
          <div className="h-[340px] flex items-center justify-center text-xs font-mono text-gray-500">
            Sem histórico disponível para este intervalo.
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full h-[300px] sm:h-[350px] block touch-pan-y"
            onMouseLeave={() => setHoverIndex(null)}
          >
            <defs>
              <linearGradient id="trustLineGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Linhas de grade horizontais + Eixo Y direito */}
            {priceTicks.map((tick, idx) => {
              const y = priceToY(tick);
              return (
                <g key={idx}>
                  <line
                    x1={plotLeft}
                    y1={y}
                    x2={plotRight}
                    y2={y}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={plotRight + 8}
                    y={y + 3}
                    fill="#6B7280"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {formatPrice(tick)}
                  </text>
                </g>
              );
            })}

            {/* Separador do eixo Y direito */}
            <line
              x1={plotRight}
              y1={0}
              x2={plotRight}
              y2={axisBottom - 16}
              stroke="rgba(255,255,255,0.08)"
            />

            {/* Separador da área de Volume (VOL) */}
            <line
              x1={plotLeft}
              y1={volTop - 4}
              x2={plotRight}
              y2={volTop - 4}
              stroke="rgba(255,255,255,0.05)"
            />
            <text
              x={plotLeft + 4}
              y={volTop + 10}
              fill="rgba(255,255,255,0.28)"
              fontSize="9"
              fontFamily="monospace"
            >
              VOL
            </text>

            {/* Renderização Modo Linha ou Modo Candlestick */}
            {chartType === "line" ? (
              <>
                <path d={areaPath} fill="url(#trustLineGrad)" />
                <path
                  d={linePath}
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </>
            ) : null}

            {/* Velas + Barras de Volume + Colunas Interativas */}
            {candles.map((candle, idx) => {
              const slotW = plotW / candles.length;
              const centerX = plotLeft + idx * slotW + slotW / 2;
              const candleW = Math.max(3, Math.min(14, slotW * 0.62));

              const isGreen = candle.close >= candle.open;
              const color = isGreen ? "#10B981" : "#EF4444";

              const yHigh = priceToY(candle.high);
              const yLow = priceToY(candle.low);
              const yOpen = priceToY(candle.open);
              const yClose = priceToY(candle.close);

              const bodyTop = Math.min(yOpen, yClose);
              const bodyHeight = Math.max(2, Math.abs(yClose - yOpen));

              // Barra de Volume proporcional
              const volBarH =
                maxVolume > 0 && candle.volume > 0
                  ? Math.max(2, (candle.volume / maxVolume) * volH)
                  : 2;

              return (
                <g
                  key={`${candle.time}-${idx}`}
                  onMouseEnter={() => setHoverIndex(idx)}
                  onClick={() => setHoverIndex(idx)}
                  className="cursor-crosshair"
                >
                  {/* Barra de Volume na base */}
                  <rect
                    x={centerX - candleW / 2}
                    y={volBottom - volBarH}
                    width={candleW}
                    height={volBarH}
                    fill={
                      isGreen
                        ? "rgba(16, 185, 129, 0.35)"
                        : "rgba(239, 68, 68, 0.35)"
                    }
                    rx={1}
                  />

                  {/* Candlestick (Pavio + Corpo) */}
                  {chartType === "candles" && (
                    <>
                      <line
                        x1={centerX}
                        y1={yHigh}
                        x2={centerX}
                        y2={yLow}
                        stroke={color}
                        strokeWidth={1.3}
                      />
                      <rect
                        x={centerX - candleW / 2}
                        y={bodyTop}
                        width={candleW}
                        height={bodyHeight}
                        fill={color}
                        rx={1}
                      />
                    </>
                  )}

                  {/* Área invisível de toque/hover para precisão no mobile e desktop */}
                  <rect
                    x={plotLeft + idx * slotW}
                    y={plotTop}
                    width={slotW}
                    height={volBottom - plotTop}
                    fill="transparent"
                  />
                </g>
              );
            })}

            {/* Crosshair vertical e horizontal ao passar o cursor */}
            {hoverIndex !== null && candles[hoverIndex] && (
              <g pointerEvents="none">
                {(() => {
                  const slotW = plotW / candles.length;
                  const cx = plotLeft + hoverIndex * slotW + slotW / 2;
                  const cy = priceToY(candles[hoverIndex].close);
                  return (
                    <>
                      <line
                        x1={cx}
                        y1={plotTop}
                        x2={cx}
                        y2={volBottom}
                        stroke="rgba(212,175,55,0.45)"
                        strokeDasharray="3 3"
                      />
                      <line
                        x1={plotLeft}
                        y1={cy}
                        x2={plotRight}
                        y2={cy}
                        stroke="rgba(212,175,55,0.45)"
                        strokeDasharray="3 3"
                      />
                      <circle
                        cx={cx}
                        cy={cy}
                        r={4}
                        fill="#D4AF37"
                        stroke="#070A10"
                        strokeWidth={1.5}
                      />
                    </>
                  );
                })()}
              </g>
            )}

            {/* Linha tracejada do Preço Atual + Badge Azul no Eixo Direito (estilo Trust Wallet) */}
            {currentPrice > 0 && (
              <g pointerEvents="none">
                <line
                  x1={plotLeft}
                  y1={currentPriceY}
                  x2={plotRight}
                  y2={currentPriceY}
                  stroke="#3B82F6"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <rect
                  x={plotRight + 3}
                  y={currentPriceY - 9}
                  width={96}
                  height={18}
                  rx={4}
                  fill="#2563EB"
                />
                <text
                  x={plotRight + 8}
                  y={currentPriceY + 3.5}
                  fill="#FFFFFF"
                  fontSize="10"
                  fontWeight="bold"
                  fontFamily="monospace"
                >
                  {formatPrice(currentPrice)}
                </text>
              </g>
            )}

            {/* Eixo X inferior (Datas / Horas) */}
            {xLabelIndices.map((idx) => {
              if (!candles[idx]) return null;
              const slotW = plotW / candles.length;
              const x = plotLeft + idx * slotW + slotW / 2;
              return (
                <g key={`x-${idx}`}>
                  <line
                    x1={x}
                    y1={plotTop}
                    x2={x}
                    y2={volBottom}
                    stroke="rgba(255,255,255,0.03)"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={x}
                    y={axisBottom - 4}
                    textAnchor="middle"
                    fill="#6B7280"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {formatAxisDate(candles[idx].time)}
                  </text>
                </g>
              );
            })}
          </svg>
        )}
      </div>

      {/* BARRA INFERIOR DE TIMEFRAMES (1H, 4H, 1D, 1W, 1M) & MODO LINHA/VELAS (ESTILO TRUST WALLET) */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 mt-4 pt-3 border-t border-white/5">
        <div className="flex items-center gap-1.5">
          {/* Botão alternar Velas / Linha */}
          <button
            type="button"
            onClick={() =>
              setChartType((prev) => (prev === "candles" ? "line" : "candles"))
            }
            title={
              chartType === "candles"
                ? "Mudar para Gráfico de Linha"
                : "Mudar para Velas Candlestick"
            }
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-[#D4AF37] transition cursor-pointer mr-1"
          >
            {chartType === "candles" ? (
              <LineChart size={16} />
            ) : (
              <CandlestickChart size={16} />
            )}
          </button>

          {TIMEFRAMES.map((tf) => {
            const active = timeframe === tf;
            return (
              <button
                key={tf}
                type="button"
                onClick={() => {
                  setHoverIndex(null);
                  setTimeframe(tf);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer ${
                  active
                    ? "bg-[#D4AF37] text-black shadow-md shadow-[#D4AF37]/20"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {tf}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono text-gray-500">
          <span className="px-2 py-0.5 rounded bg-white/5 text-gray-300">
            Indicators: <strong className="text-[#D4AF37]">VOL</strong>
          </span>
          <span className="text-[#D4AF37]">BSC Mainnet</span>
        </div>
      </div>
    </motion.div>
  );
};

export default ECoinChart;