import { Candle, ChartTimeframe } from "../types/candle";
import { ECOIN_TOKEN_ADDRESS, GECKOTERMINAL_BASE } from "../constants";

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

const TIMEFRAME_CONFIG: Record<
  ChartTimeframe,
  { timeframe: "minute" | "hour" | "day"; aggregate: number; limit: number }
> = {
  "1H": { timeframe: "minute", aggregate: 1, limit: 60 },
  "4H": { timeframe: "minute", aggregate: 5, limit: 48 },
  "1D": { timeframe: "hour", aggregate: 1, limit: 24 },
  "1W": { timeframe: "hour", aggregate: 4, limit: 42 },
  "1M": { timeframe: "day", aggregate: 1, limit: 30 },
};

let cachedBestPool: { address: string; dexName: string; fetchedAt: number } | null =
  null;

export const dexHistoryService = {
  async getBestPoolStats(): Promise<DexPoolStats | null> {
    try {
      const url = `${GECKOTERMINAL_BASE}/networks/bsc/tokens/${ECOIN_TOKEN_ADDRESS.toLowerCase()}/pools?page=1`;
      const res = await fetch(url, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (!res.ok) return null;
      const json = await res.json();
      const pools = Array.isArray(json?.data) ? json.data : [];
      if (pools.length === 0) return null;

      // Escolhe a pool com maior liquidez USD
      const sorted = [...pools].sort((a, b) => {
        const liqA = Number(a?.attributes?.reserve_in_usd || 0);
        const liqB = Number(b?.attributes?.reserve_in_usd || 0);
        return liqB - liqA;
      });

      const best = sorted[0];
      const attr = best.attributes || {};
      const poolAddress = String(attr.address || "");
      const dexId = String(
        best?.relationships?.dex?.data?.id || "PancakeSwap"
      );

      if (poolAddress) {
        cachedBestPool = {
          address: poolAddress,
          dexName: dexId,
          fetchedAt: Date.now(),
        };
      }

      const tx24 = attr?.transactions?.h24 || {};
      const buys24h = Number(tx24.buys || 0);
      const sells24h = Number(tx24.sells || 0);
      const volume24hUsd = Number(attr?.volume_usd?.h24 || 0);
      const totalTx = buys24h + sells24h;

      return {
        poolAddress,
        dexName: dexId,
        priceUsd: Number(attr.base_token_price_usd || 0),
        priceChange24h: Number(attr?.price_change_percentage?.h24 || 0),
        liquidityUsd: Number(attr.reserve_in_usd || 0),
        volume24hUsd,
        buys24h,
        sells24h,
        buyVolume24h:
          totalTx > 0 ? volume24hUsd * (buys24h / totalTx) : volume24hUsd * 0.5,
        sellVolume24h:
          totalTx > 0 ? volume24hUsd * (sells24h / totalTx) : volume24hUsd * 0.5,
      };
    } catch (error) {
      console.error("Erro ao consultar pools DEX da E-Coin:", error);
      return null;
    }
  },

  async getHistoricalCandles(tf: ChartTimeframe): Promise<Candle[]> {
    try {
      let poolAddress = cachedBestPool?.address;

      if (!poolAddress || Date.now() - (cachedBestPool?.fetchedAt || 0) > 300_000) {
        const poolStats = await this.getBestPoolStats();
        poolAddress = poolStats?.poolAddress;
      }

      if (!poolAddress) return [];

      const cfg = TIMEFRAME_CONFIG[tf];
      const url = `${GECKOTERMINAL_BASE}/networks/bsc/pools/${poolAddress}/ohlcv/${cfg.timeframe}?aggregate=${cfg.aggregate}&limit=${cfg.limit}&currency=usd&token=${ECOIN_TOKEN_ADDRESS.toLowerCase()}`;

      const res = await fetch(url, {
        headers: { Accept: "application/json" },
        cache: "no-store",
      });

      if (!res.ok) return [];
      const json = await res.json();
      const list = json?.data?.attributes?.ohlcv_list;

      if (!Array.isArray(list) || list.length === 0) return [];

      // GeckoTerminal retorna [timestamp_sec, open, high, low, close, volume] do mais recente para o mais antigo
      const parsed: Candle[] = list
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

      return parsed;
    } catch (error) {
      console.error("Erro ao carregar velas históricas OHLCV:", error);
      return [];
    }
  },
};