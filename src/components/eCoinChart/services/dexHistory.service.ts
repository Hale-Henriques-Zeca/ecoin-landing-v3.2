import { Candle, ChartTimeframe } from "../types/candle";

export interface DexPoolStats {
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
}

interface DexApiResponse {
  poolStats: DexPoolStats | null;
  candles: Candle[];
}

const inflightRequests = new Map<string, Promise<DexApiResponse>>();

async function fetchDexPayload(tf: ChartTimeframe): Promise<DexApiResponse> {
  const existing = inflightRequests.get(tf);
  if (existing) return existing;

  const promise = (async () => {
    try {
      const res = await fetch(`/api/ecoin-dex?tf=${encodeURIComponent(tf)}`, {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) return { poolStats: null, candles: [] };
      const data = (await res.json()) as DexApiResponse;
      return {
        poolStats: data?.poolStats ?? null,
        candles: Array.isArray(data?.candles) ? data.candles : [],
      };
    } catch {
      return { poolStats: null, candles: [] };
    } finally {
      inflightRequests.delete(tf);
    }
  })();

  inflightRequests.set(tf, promise);
  return promise;
}

export const dexHistoryService = {
  async getBestPoolStats(): Promise<DexPoolStats | null> {
    const { poolStats } = await fetchDexPayload("1M");
    return poolStats;
  },

  async getHistoricalCandles(tf: ChartTimeframe): Promise<Candle[]> {
    const { candles } = await fetchDexPayload(tf);
    return candles;
  },
};