export type MainRankingTab =
  | "ecnTrader"
  | "referrals"
  | "ecGas"
  | "liveClaims"
  | "pending";

export type TraderSubMode = "topMargin" | "liveProfit" | "topGainers";
export type ReferralSubMode = "all" | "level1" | "level2" | "level3";
export type PoolFilter = "ALL" | "ECOIN" | "STABLE";
export type EcGasBotFilter = "ALL" | "ECOIN_BOT" | "STABLE_BOT";
export type TimeWindowKey = "90d" | "30d" | "15d" | "7d" | "1d";

export type RewardAssetSymbol = "eCoin" | "USDT" | "E-USD" | "BNB";

export interface RankingEntry {
  address: `0x${string}`;
  displayName: string;
  stakedECoin: number; // Principal em eCoin no Staking (ou capacidade total na aba ecGas)
  poolSharePercent: number; // % de participação no pool total
  liveProfit: number; // Lucro pendente ao vivo (zera ao sacar)
  periodGain: number; // Acumulado na janela (90d, 30d, 15d, 7d, 1d)
  rewardSymbol: RewardAssetSymbol;
  poolType: "ECOIN" | "STABLE";
  vipTier: string; // Ex: ECN-VIP6 ou R-VIP5

  // Breakdown detalhado Stable Pool (USDT + E-USD)
  liveUSDT?: number;
  liveEUSD?: number;
  periodUSDT?: number;
  periodEUSD?: number;

  // Breakdown detalhado ecGas & VIP (Bot eCoin vs Bot Stables USDT/E-USD)
  gasCapacity?: number;
  gasConsumed?: number;
  gasRemaining?: number;
  gasCapacityECoin?: number;
  gasRemainingECoin?: number;
  gasCapacityStable?: number;
  gasRemainingStable?: number;
  gasSpentUSDT?: number;
  gasSpentEUSD?: number;
  gasSpentECoin?: number;

  // Breakdown multi-moeda para Referrals
  tokenBreakdown?: Partial<Record<RewardAssetSymbol, number>>;

  directReferralsCount?: number; // Contagem de convidados no filtro/período ativo
  l1Count?: number; // Nível 1 (Direto) no período
  l2Count?: number; // Nível 2 (Indireto) no período
  l3Count?: number; // Nível 3 (Rede) no período
  l1Gain?: number; // Comissões Nível 1 (Direto) no período
  l2Gain?: number; // Comissões Nível 2 (Indireto) no período
  l3Gain?: number; // Comissões Nível 3 (Rede) no período
  lastTxHash?: `0x${string}`;
}

export const TIME_WINDOWS: { key: TimeWindowKey; label: string; days: number }[] = [
  { key: "90d", label: "90 Dia", days: 90 },
  { key: "30d", label: "30 Dia", days: 30 },
  { key: "15d", label: "15 Dia", days: 15 },
  { key: "7d", label: "7 Dia", days: 7 },
  { key: "1d", label: "1 Dia", days: 1 },
];

export const REFERRAL_LEVEL_FILTERS: {
  key: ReferralSubMode;
  label: string;
  shortLabel: string;
}[] = [
  { key: "all", label: "Todos os Níveis (L1–L3)", shortLabel: "Geral (3 Níveis)" },
  { key: "level1", label: "Nível 1 · Direto", shortLabel: "Direto (L1)" },
  { key: "level2", label: "Nível 2 · Indireto", shortLabel: "Indireto (L2)" },
  { key: "level3", label: "Nível 3 · Rede", shortLabel: "Rede (L3)" },
];

export function shortenWallet(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

export function computeVipTier(
  stakedECoin: number,
  prefix: "ECN-VIP" | "R-VIP" = "ECN-VIP"
): string {
  if (stakedECoin >= 50_000) return `${prefix}6`;
  if (stakedECoin >= 20_000) return `${prefix}5`;
  if (stakedECoin >= 5_000) return `${prefix}4`;
  if (stakedECoin >= 1_000) return `${prefix}3`;
  if (stakedECoin >= 250) return `${prefix}2`;
  return `${prefix}1`;
}

export function getBscScanAddressUrl(
  address: string,
  txHash?: string
): string {
  if (txHash) return `https://bscscan.com/tx/${txHash}`;
  return `https://bscscan.com/address/${address}`;
}

/**
 * Escala tipográfica elástica para valores principais nos cartões (320px -> desktop).
 * Reduz o tamanho em px conforme a quantidade de caracteres aumenta, evitando quebra/overflow.
 */
export function getElasticPrimaryNumberSize(valueStr: string): string {
  const len = valueStr.length;
  if (len <= 8) return "text-[clamp(0.8rem,3.6vw,1.02rem)]";
  if (len <= 11) return "text-[clamp(0.72rem,3.2vw,0.92rem)]";
  if (len <= 14) return "text-[clamp(0.64rem,2.8vw,0.82rem)]";
  if (len <= 18) return "text-[clamp(0.57rem,2.45vw,0.74rem)]";
  return "text-[clamp(0.5rem,2.15vw,0.66rem)]";
}

/**
 * Escala tipográfica elástica para badges secundários e valores auxiliares.
 */
export function getElasticBadgeNumberSize(valueStr: string): string {
  const len = valueStr.length;
  if (len <= 10) return "text-[clamp(0.62rem,2.6vw,0.72rem)]";
  if (len <= 15) return "text-[clamp(0.56rem,2.35vw,0.66rem)]";
  if (len <= 20) return "text-[clamp(0.51rem,2.1vw,0.61rem)]";
  return "text-[clamp(0.47rem,1.9vw,0.56rem)]";
}