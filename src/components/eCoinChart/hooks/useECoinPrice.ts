"use client";

import { useEffect, useState } from "react";
import { useEpayLiveRates } from "@/hooks/ePayAgentSystem/useEpayLiveRates";
import { dexHistoryService } from "../services/dexHistory.service";
import { pancakeService } from "../services/pancake.service";
import { PriceData } from "../types/price";
import { PRICE_REF_STORAGE_KEY, REFRESH_PRICE } from "../constants";

const DAY_MS = 24 * 60 * 60 * 1000;

export function useECoinPrice(): PriceData {
  const { ecoinPriceUsd, usdtPriceUsd, loadingRates } = useEpayLiveRates("USD");
  const [change24h, setChange24h] = useState<number>(0);
  const [liquidity, setLiquidity] = useState<number>(0);
  const [volume24h, setVolume24h] = useState<number>(0);
  const [buys24h, setBuys24h] = useState<number>(0);
  const [sells24h, setSells24h] = useState<number>(0);
  const [buyVolume24h, setBuyVolume24h] = useState<number>(0);
  const [sellVolume24h, setSellVolume24h] = useState<number>(0);
  const [poolAddress, setPoolAddress] = useState<string>("");
  const [dexName, setDexName] = useState<string>("PancakeSwap");

  const oraclePrice = Number(ecoinPriceUsd) || 0;
  const liveUsdt = Number(usdtPriceUsd) || 1;
  const [dexPrice, setDexPrice] = useState<number>(0);

  const livePrice = oraclePrice > 0 ? oraclePrice : dexPrice;

  // Sincroniza dados reais da DEX (variação 24h, liquidez DEX, volume 24h, compras/vendas) + liquidez on-chain do protocolo
  useEffect(() => {
    let active = true;

    async function syncMarketStats() {
      const [dexStats, onChainMetrics] = await Promise.all([
        dexHistoryService.getBestPoolStats(),
        pancakeService.getOnChainMetrics(),
      ]);

      if (!active) return;

      if (dexStats) {
        if (dexStats.priceUsd > 0) setDexPrice(dexStats.priceUsd);
        setChange24h(dexStats.priceChange24h);
        setVolume24h(dexStats.volume24hUsd);
        setBuys24h(dexStats.buys24h);
        setSells24h(dexStats.sells24h);
        setBuyVolume24h(dexStats.buyVolume24h);
        setSellVolume24h(dexStats.sellVolume24h);
        setPoolAddress(dexStats.poolAddress);
        setDexName(dexStats.dexName);
      }

      const effectivePrice = oraclePrice > 0 ? oraclePrice : dexStats?.priceUsd || 0;
      const protocolLiquidityUsd =
        onChainMetrics.poolEcoinBalance * effectivePrice +
        onChainMetrics.poolUsdtBalance * liveUsdt;

      const dexLiq = dexStats?.liquidityUsd || 0;
      setLiquidity(protocolLiquidityUsd > 0 ? protocolLiquidityUsd : dexLiq);
    }

    void syncMarketStats();
    const interval = setInterval(() => void syncMarketStats(), REFRESH_PRICE);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [oraclePrice, liveUsdt]);

  // Fallback local de variação 24h se a DEX retornar 0
  useEffect(() => {
    if (livePrice <= 0 || change24h !== 0 || typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(PRICE_REF_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { price: number; timestamp: number };
        if (Date.now() - parsed.timestamp <= DAY_MS && parsed.price > 0) {
          setChange24h(
            Number((((livePrice - parsed.price) / parsed.price) * 100).toFixed(2))
          );
          return;
        }
      }
      localStorage.setItem(
        PRICE_REF_STORAGE_KEY,
        JSON.stringify({ price: livePrice, timestamp: Date.now() })
      );
    } catch {
      // ignora
    }
  }, [livePrice, change24h]);

  return {
    price: livePrice,
    change24h,
    volume24h,
    liquidity,
    buys24h,
    sells24h,
    buyVolume24h,
    sellVolume24h,
    poolAddress,
    dexName,
    isLoading: loadingRates && livePrice === 0,
  };
}