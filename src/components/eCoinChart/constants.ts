import { CONTRACTS } from "@/lib/contracts/contracts";

export const REFRESH_PRICE = 10000;
export const REFRESH_CHART = 30000;
export const NETWORK = "BSC Mainnet";

export const ECOIN_TOKEN_ADDRESS = CONTRACTS.ECOIN;
export const USDT_TOKEN_ADDRESS = CONTRACTS.USDT;
export const CORPORATE_SWAP_ADDRESS = CONTRACTS.CORPORATE_SWAP;
export const LIQUIDITY_POOL_ADDRESS = CONTRACTS.LIQUIDITY_POOL;
export const PANCAKE_INFINITY_POOL_MANAGER =
  CONTRACTS.PANCAKE_INFINITY_POOL_MANAGER;
export const PANCAKE_INFINITY_POOL_ID = CONTRACTS.PANCAKE_INFINITY_POOL_ID;

export const GECKOTERMINAL_BASE = "https://api.geckoterminal.com/api/v2";
export const CANDLE_STORAGE_PREFIX = "ekd_ecoin_ohlcv_v2";
export const PRICE_REF_STORAGE_KEY = "ekd_ecoin_24h_ref_v2";