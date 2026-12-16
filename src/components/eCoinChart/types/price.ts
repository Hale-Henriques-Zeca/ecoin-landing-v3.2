export interface PriceData {
  price: number;
  change24h: number;
  volume24h: number;
  liquidity: number;
  buys24h: number;
  sells24h: number;
  buyVolume24h: number;
  sellVolume24h: number;
  poolAddress: string;
  dexName: string;
  isLoading: boolean;
}