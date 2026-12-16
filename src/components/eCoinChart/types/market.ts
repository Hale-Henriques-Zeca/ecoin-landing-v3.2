export interface MarketData {
  marketCap: number;
  fdv: number;
  volume: number;
  liquidity: number;
  buys24h: number;
  sells24h: number;
  buyVolume24h: number;
  sellVolume24h: number;
  lastUpdate: string;
  supply: number;
  isLoading: boolean;
}