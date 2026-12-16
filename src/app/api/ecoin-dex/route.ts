import { NextRequest, NextResponse } from "next/server";
import { CONTRACTS } from "@/lib/contracts/contracts";

const GECKO_BASE = "https://api.geckoterminal.com/api/v2";
const DEXSCREENER_TOKEN_URL = `https://api.dexscreener.com/latest/dex/tokens/${CONTRACTS.ECOIN}`;

const TIMEFRAME_MAP: Record<
  string,
  { timeframe: "minute" | "hour" | "day"; aggregate: number; limit: number }
> = {
  "1H": { timeframe: "minute", aggregate: 1, limit: 60 },
  "4H": { timeframe: "minute", aggregate: 5, limit: 48 },
  "1D": { timeframe: "hour", aggregate: 1, limit: 24 },
  "1W": { timeframe: "hour", aggregate: 4, limit: 42 },
  "1M": { timeframe: "day", aggregate: 1, limit: 30 },
};

async function fetchWithTimeout(url: string, timeoutMs = 6000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "EdenKingDom-Analytics/1.0",
      },
      next: { revalidate: 15 },
    });
  } finally {
    clearTimeout(id);
  }
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const tf = (searchParams.get("tf") || "1M").toUpperCase();
  const tokenAddr = CONTRACTS.ECOIN.toLowerCase();

  let poolStats: {
    poolAddress: string;
    dexName: string;
    priceUsd: number;
    priceChange24h: number;
    liquidityUsd: number;
    volume24hUsd: number;
    buys24h: number;
    sells24h: number;
    buyVolume24h: number;
    sellVolume24h: number;
  } | null = null;

  let candles: Array<{
    time: number;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
  }> = [];

  // 1. Tenta GeckoTerminal no servidor
  try {
    const poolsRes = await fetchWithTimeout(
      `${GECKO_BASE}/networks/bsc/tokens/${tokenAddr}/pools?page=1`
    );

    if (poolsRes.ok) {
      const json = await poolsRes.json();
      const pools = Array.isArray(json?.data) ? json.data : [];

      if (pools.length > 0) {
        const sorted = [...pools].sort(
          (a, b) =>
            Number(b?.attributes?.reserve_in_usd || 0) -
            Number(a?.attributes?.reserve_in_usd || 0)
        );
        const best = sorted[0];
        const attr = best.attributes || {};
        const poolAddress = String(attr.address || "");
        const dexId = String(
          best?.relationships?.dex?.data?.id || "PancakeSwap"
        );
        const tx24 = attr?.transactions?.h24 || {};
        const buys24h = Number(tx24.buys || 0);
        const sells24h = Number(tx24.sells || 0);
        const volume24hUsd = Number(attr?.volume_usd?.h24 || 0);
        const totalTx = buys24h + sells24h;

        poolStats = {
          poolAddress,
          dexName: dexId,
          priceUsd: Number(attr.base_token_price_usd || 0),
          priceChange24h: Number(attr?.price_change_percentage?.h24 || 0),
          liquidityUsd: Number(attr.reserve_in_usd || 0),
          volume24hUsd,
          buys24h,
          sells24h,
          buyVolume24h:
            totalTx > 0
              ? volume24hUsd * (buys24h / totalTx)
              : volume24hUsd * 0.5,
          sellVolume24h:
            totalTx > 0
              ? volume24hUsd * (sells24h / totalTx)
              : volume24hUsd * 0.5,
        };

        if (poolAddress) {
          const cfg = TIMEFRAME_MAP[tf] || TIMEFRAME_MAP["1M"];
          const ohlcvRes = await fetchWithTimeout(
            `${GECKO_BASE}/networks/bsc/pools/${poolAddress}/ohlcv/${cfg.timeframe}?aggregate=${cfg.aggregate}&limit=${cfg.limit}&currency=usd&token=${tokenAddr}`
          );

          if (ohlcvRes.ok) {
            const ohlcvJson = await ohlcvRes.json();
            const list = ohlcvJson?.data?.attributes?.ohlcv_list;
            if (Array.isArray(list)) {
              candles = list
                .map((item: number[]) => ({
                  time: Number(item[0]) * 1000,
                  open: Number(item[1]),
                  high: Number(item[2]),
                  low: Number(item[3]),
                  close: Number(item[4]),
                  volume: Number(item[5] || 0),
                }))
                .filter((c) => c.open > 0 && c.close > 0)
                .sort((a, b) => a.time - b.time);
            }
          }
        }
      }
    }
  } catch {
    // Fallback silencioso para DexScreener abaixo
  }

  // 2. Fallback automático via DexScreener caso GeckoTerminal esteja sob rate-limit
  if (!poolStats) {
    try {
      const dsRes = await fetchWithTimeout(DEXSCREENER_TOKEN_URL);
      if (dsRes.ok) {
        const dsJson = await dsRes.json();
        const pairs = Array.isArray(dsJson?.pairs) ? dsJson.pairs : [];
        const bscPairs = pairs.filter((p: { chainId?: string }) => p.chainId === "bsc");
        const bestPair = (bscPairs.length > 0 ? bscPairs : pairs).sort(
          (
            a: { liquidity?: { usd?: number } },
            b: { liquidity?: { usd?: number } }
          ) => Number(b?.liquidity?.usd || 0) - Number(a?.liquidity?.usd || 0)
        )[0];

        if (bestPair) {
          const buys24h = Number(bestPair?.txns?.h24?.buys || 0);
          const sells24h = Number(bestPair?.txns?.h24?.sells || 0);
          const volume24hUsd = Number(bestPair?.volume?.h24 || 0);
          const totalTx = buys24h + sells24h;

          poolStats = {
            poolAddress: String(bestPair.pairAddress || ""),
            dexName: String(bestPair.dexId || "PancakeSwap"),
            priceUsd: Number(bestPair.priceUsd || 0),
            priceChange24h: Number(bestPair?.priceChange?.h24 || 0),
            liquidityUsd: Number(bestPair?.liquidity?.usd || 0),
            volume24hUsd,
            buys24h,
            sells24h,
            buyVolume24h:
              totalTx > 0
                ? volume24hUsd * (buys24h / totalTx)
                : volume24hUsd * 0.5,
            sellVolume24h:
              totalTx > 0
                ? volume24hUsd * (sells24h / totalTx)
                : volume24hUsd * 0.5,
          };
        }
      }
    } catch {
      // Retorna resposta limpa mesmo sem rede externa
    }
  }

  return NextResponse.json(
    { poolStats, candles },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=15, stale-while-revalidate=30",
      },
    }
  );
}