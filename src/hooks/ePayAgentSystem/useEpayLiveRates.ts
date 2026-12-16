"use client";

import { useEffect, useState } from "react";
import { formatUnits, parseUnits } from "viem";
import { useReadContract } from "wagmi";
import { EPAY_HUB_CONTRACTS } from "@/lib/contracts/ePayHubContracts";
import { corporateSwapQuoteAbi } from "@/lib/abis/ePayAgentSystem/corporateSwapQuoteAbi";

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

  // 2. Preço real do BNB + USDT de mercado + Câmbio Fiat ao vivo
  useEffect(() => {
    let active = true;

    async function fetchRates() {
      setLoadingRates(true);
      try {
        const [bnbRes, usdtRes, fxRes] = await Promise.all([
          fetch("https://api.binance.com/api/v3/ticker/price?symbol=BNBUSDT"),
          fetch(
            "https://api.coingecko.com/api/v3/simple/price?ids=tether&vs_currencies=usd"
          ),
          fetch("https://open.er-api.com/v6/latest/USD"),
        ]);

        if (bnbRes.ok) {
          const bnbJson = await bnbRes.json();
          const parsedBnb = Number(bnbJson?.price);
          if (active && Number.isFinite(parsedBnb) && parsedBnb > 0) {
            setBnbPriceUsd(parsedBnb);
          }
        }

        if (usdtRes.ok) {
          const usdtJson = await usdtRes.json();
          const parsedUsdt = Number(usdtJson?.tether?.usd);
          if (active && Number.isFinite(parsedUsdt) && parsedUsdt > 0) {
            setUsdtPriceUsd(parsedUsdt);
          }
        }

        if (fxRes.ok) {
          const fxJson = await fxRes.json();
          if (fiatCode === "USD" || fiatCode === "USDT") {
            if (active) setFiatPerUsd(1);
          } else if (fiatCode === "E-COIN") {
            if (active) setFiatPerUsd(1 / ecoinPriceUsd);
          } else {
            const rate = Number(fxJson?.rates?.[fiatCode]);
            if (active && Number.isFinite(rate) && rate > 0) {
              setFiatPerUsd(rate);
            }
          }
        }
      } catch (err) {
        console.error("Live rate fetch error:", err);
      } finally {
        if (active) setLoadingRates(false);
      }
    }

    fetchRates();
    const interval = setInterval(fetchRates, 30_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [fiatCode, ecoinPriceUsd]);

  return {
    ecoinPriceUsd,
    bnbPriceUsd,
    usdtPriceUsd,
    eusdPriceUsd: 1.0, // eDollar mantido atrelado a 1.00 USD tradicional
    fiatPerUsd,
    loadingRates,
  };
}