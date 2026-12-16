"use client";

import { useEffect, useState } from "react";
import { Candle, ChartTimeframe } from "../types/candle";
import { useECoinPrice } from "./useECoinPrice";
import { dexHistoryService } from "../services/dexHistory.service";
import { CANDLE_STORAGE_PREFIX, REFRESH_CHART } from "../constants";

export function useCandlestick(timeframe: ChartTimeframe = "1M"): {
  candles: Candle[];
  isLoadingHistory: boolean;
} {
  const { price } = useECoinPrice();
  const [candles, setCandles] = useState<Candle[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState<boolean>(true);

  // Carrega histórico real OHLCV da DEX para o timeframe escolhido
  useEffect(() => {
    let active = true;
    setIsLoadingHistory(true);

    const storageKey = `${CANDLE_STORAGE_PREFIX}:${timeframe}`;
    if (typeof window !== "undefined") {
      try {
        const cached = localStorage.getItem(storageKey);
        if (cached) {
          const parsed = JSON.parse(cached) as Candle[];
          if (Array.isArray(parsed) && parsed.length > 0) {
            setCandles(parsed);
          }
        }
      } catch {
        // ignora
      }
    }

    async function loadHistory() {
      const history = await dexHistoryService.getHistoricalCandles(timeframe);
      if (!active) return;

      if (history.length > 0) {
        setCandles(history);
        if (typeof window !== "undefined") {
          try {
            localStorage.setItem(storageKey, JSON.stringify(history));
          } catch {
            // ignora
          }
        }
      }
      setIsLoadingHistory(false);
    }

    void loadHistory();
    const interval = setInterval(() => void loadHistory(), REFRESH_CHART);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [timeframe]);

  // Atualiza a última vela com o tick ao vivo do oráculo
  useEffect(() => {
    if (!price || price <= 0) return;

    setCandles((prev) => {
      if (prev.length === 0) {
        return [
          {
            time: Date.now(),
            open: price,
            high: price,
            low: price,
            close: price,
            volume: 0,
          },
        ];
      }

      const last = prev[prev.length - 1];
      const updatedLast: Candle = {
        ...last,
        high: Math.max(last.high, price),
        low: Math.min(last.low, price),
        close: price,
      };

      return [...prev.slice(0, -1), updatedLast];
    });
  }, [price]);

  return { candles, isLoadingHistory };
}