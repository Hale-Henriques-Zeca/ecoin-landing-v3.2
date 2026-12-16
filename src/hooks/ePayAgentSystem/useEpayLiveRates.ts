"use client";

import { useEffect, useState } from "react";
import { formatUnits, parseUnits } from "viem";
import { useReadContract } from "wagmi";
import { EPAY_HUB_CONTRACTS } from "@/lib/contracts/ePayHubContracts";
import { corporateSwapQuoteAbi } from "@/lib/abis/ePayAgentSystem/corporateSwapQuoteAbi";

async function safeFetchJson(url: string, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export function useEpayLiveRates(fiatCode: string) {
  const [bnbPriceUsd, setBnbPriceUsd] = useState<number>(620);
  const [usdtPriceUsd, setUsdtPriceUsd] = useState<number>(1.0);
  const [fiatPerUsd, setFiatPerUsd] = useState<number>(1);
  const [loadingRates, setLoadingRates] = useState<boolean>(false);

  // 1. Preço real da eCoin lido diretamente do CorporateSwap (PancakeSwap Infinity CL)
  const oneUSDT = parseUnits("1", 18);
  const { data: buyQuote } = useReadContract({
    address: EPAY_HUB_CONTRACTS.CorporateSwap,
    abi: corporateSwapQuoteAbi,
    functionName: "previewBuy",
    args: [oneUSDT],
    query: { refetchInterval: 10_000 },
  });

  const quoteTuple = buyQuote as
    | readonly [bigint, bigint, bigint, bigint, bigint]
    | undefined;
  const ecoinForOneUSDT = quoteTuple?.[3] ?? 0n;
  const ecoinPriceUsd =
    ecoinForOneUSDT > 0n
      ? 1 / Number(formatUnits(ecoinForOneUSDT, 18))
      : 0.0000675;

  // 2. Preço real do BNB + USDT de mercado + Câmbio Fiat ao vivo (sem crash por rate-limit)
  useEffect(() => {
    let active = true;

    async function fetchRates() {
      setLoadingRates(true);
      try {
        const [bnbJson, usdtJson, fxJson] = await Promise.all([
          safeFetchJson(
            "https://api.binance.com/api/v3/ticker/price?symbol=BNBUSDT"
          ),
          safeFetchJson(
            "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=usd"
          ),
          safeFetchJson("https://open.er-api.com/v6/latest/USD"),
        ]);

        if (!active) return;

        const parsedBnb = Number(bnbJson?.price);
        if (Number.isFinite(parsedBnb) && parsedBnb > 0) {
          setBnbPriceUsd(parsedBnb);
        }

        const parsedUsdt = Number(usdtJson?.tether?.usd);
        if (Number.isFinite(parsedUsdt) && parsedUsdt > 0) {
          setUsdtPriceUsd(parsedUsdt);
        }

        if (fiatCode === "USD" || fiatCode === "USDT") {
          setFiatPerUsd(1);
        } else if (fiatCode === "E-COIN") {
          setFiatPerUsd(1 / ecoinPriceUsd);
        } else if (fxJson) {
          const rate = Number(fxJson?.rates?.[fiatCode]);
          if (Number.isFinite(rate) && rate > 0) {
            setFiatPerUsd(rate);
          }
        }
      } finally {
        if (active) setLoadingRates(false);
      }
    }

    void fetchRates();
    const interval = setInterval(() => void fetchRates(), 30_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [fiatCode, ecoinPriceUsd]);

  return {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd: 1.0,
    fiatPerUsd,
    loadingRates,
  };
}