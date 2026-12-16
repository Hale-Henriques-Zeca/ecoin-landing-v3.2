"use client";

import { useEffect, useState } from "react";
import { useECoinPrice } from "./useECoinPrice";
import { useTokenSupply } from "./useTokenSupply";
import { calculateMarketCap } from "../utils/marketCap";
import { MarketData } from "../types/market";
import { formatTime } from "../utils/time";

export function useMarketData(): MarketData {
  const {
    price,
    volume24h,
    liquidity,
    buys24h,
    sells24h,
    buyVolume24h,
    sellVolume24h,
    isLoading,
  } = useECoinPrice();
  const supply = useTokenSupply();
  const [lastUpdate, setLastUpdate] = useState<string>("--:--:--");

  useEffect(() => {
    if (price > 0 || supply > 0) {
      setLastUpdate(formatTime(Date.now()));
    }
  }, [price, supply]);

  const marketCap = calculateMarketCap(price, supply);

  return {
    marketCap,
    fdv: marketCap,
    volume: volume24h,
    liquidity,
    buys24h,
    sells24h,
    buyVolume24h,
    sellVolume24h,
    lastUpdate,
    supply,
    isLoading,
  };
}