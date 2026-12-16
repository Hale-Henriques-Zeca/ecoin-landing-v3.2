import { keccak256, stringToBytes } from "viem";

export interface ActivityMetadata {
  code: string;
  label: string;
  category:
    | "EPAY_AGENT"
    | "EPAY_MERCHANT"
    | "SALARY_PRIZE"
    | "MINING_STAKING"
    | "SWAP_FINANCE"
    | "REFERRAL"
    | "WALLET_SECURITY"
    | "OTHER";
}

const RAW_ACTIVITY_DEFINITIONS: Record<string, ActivityMetadata> = {
  // ===== ePay Agent Hub =====
  EPAY_CASH_IN: {
    code: "EPAY_CASH_IN",
    label: "Depósito via Agente ePay (Cash-In)",
    category: "EPAY_AGENT",
  },
  EPAY_CASH_OUT: {
    code: "EPAY_CASH_OUT",
    label: "Levantamento via Agente ePay (Cash-Out)",
    category: "EPAY_AGENT",
  },
  EPAY_CASH_IN_COMMISSION: {
    code: "EPAY_CASH_IN_COMMISSION",
    label: "Comissão de Depósito Agente (Cash-In)",
    category: "EPAY_AGENT",
  },
  EPAY_CASH_OUT_COMMISSION: {
    code: "EPAY_CASH_OUT_COMMISSION",
    label: "Comissão de Levantamento Agente (Cash-Out)",
    category: "EPAY_AGENT",
  },
  AGENT_COMMISSION: {
    code: "AGENT_COMMISSION",
    label: "Comissão de Rede Agente ePay",
    category: "EPAY_AGENT",
  },
  AGENT_SALARY_COMMISSION: {
    code: "AGENT_SALARY_COMMISSION",
    label: "Comissão de Salário / Liderança ePay",
    category: "SALARY_PRIZE",
  },
  AGENT_COMMISSION_WITHDRAW: {
    code: "AGENT_COMMISSION_WITHDRAW",
    label: "Saque de Comissões de Agente ePay",
    category: "EPAY_AGENT",
  },
  SALARY_CLAIM: {
    code: "SALARY_CLAIM",
    label: "Saque de Salário / Prêmio Team Leader",
    category: "SALARY_PRIZE",
  },

  // ===== ePay Merchant Hub (Paga Fácil) =====
  EPAY_MERCHANT_PAY: {
    code: "EPAY_MERCHANT_PAY",
    label: "Pagamento Paga Fácil (Merchant Pay)",
    category: "EPAY_MERCHANT",
  },
  EPAY_MERCHANT_RECEIVE: {
    code: "EPAY_MERCHANT_RECEIVE",
    label: "Recebimento Paga Fácil (Merchant)",
    category: "EPAY_MERCHANT",
  },
  MERCHANT_COMMISSION_CREDIT: {
    code: "MERCHANT_COMMISSION_CREDIT",
    label: "Comissão Cashback Comerciante Creditada",
    category: "EPAY_MERCHANT",
  },
  MERCHANT_COMMISSION_WITHDRAW: {
    code: "MERCHANT_COMMISSION_WITHDRAW",
    label: "Saque de Comissões do Comerciante",
    category: "EPAY_MERCHANT",
  },
  MERCHANT_PRIZE_CLAIM: {
    code: "MERCHANT_PRIZE_CLAIM",
    label: "Saque de Prêmio Paga Fácil (Prize Pool)",
    category: "SALARY_PRIZE",
  },
  MERCHANT_LEADER_COMMISSION: {
    code: "MERCHANT_LEADER_COMMISSION",
    label: "Comissão de Merchant Leader",
    category: "EPAY_MERCHANT",
  },

  // ===== Core Protocolo / Swap / Staking =====
  "BUY_E-COIN": {
    code: "BUY_E-COIN",
    label: "Buy E-Coin (Corporate Swap)",
    category: "SWAP_FINANCE",
  },
  DEPOSIT: {
    code: "DEPOSIT",
    label: "Depósito",
    category: "SWAP_FINANCE",
  },
  WITHDRAWAL: {
    code: "WITHDRAWAL",
    label: "Levantamento",
    category: "SWAP_FINANCE",
  },
  ADD_PROFIT_MARGIN: {
    code: "ADD_PROFIT_MARGIN",
    label: "Staking / Adicionar Margem",
    category: "MINING_STAKING",
  },
  REMOVE_PROFIT_MARGIN: {
    code: "REMOVE_PROFIT_MARGIN",
    label: "Remover Staking / Margem",
    category: "MINING_STAKING",
  },
  ADD_PROFIT_CAPACITY: {
    code: "ADD_PROFIT_CAPACITY",
    label: "Emissão de Capacidade (ecGas)",
    category: "MINING_STAKING",
  },
  PROFIT: {
    code: "PROFIT",
    label: "Lucro / Rendimento",
    category: "MINING_STAKING",
  },
  CLAIM: {
    code: "CLAIM",
    label: "Saque de Rendimentos",
    category: "MINING_STAKING",
  },
  TRADING: {
    code: "TRADING",
    label: "Trading / Arbitragem AI",
    category: "SWAP_FINANCE",
  },
  INVESTMENT: {
    code: "INVESTMENT",
    label: "Investimento",
    category: "SWAP_FINANCE",
  },
  CONVERSION: {
    code: "CONVERSION",
    label: "Conversão / Swap",
    category: "SWAP_FINANCE",
  },
  TRANSFER: {
    code: "TRANSFER",
    label: "Transferência",
    category: "SWAP_FINANCE",
  },
  SERVICE_FEE: {
    code: "SERVICE_FEE",
    label: "Taxa de Serviço",
    category: "SWAP_FINANCE",
  },

  // ===== Referral & Airdrop =====
  REFERRAL: {
    code: "REFERRAL",
    label: "Comissão de Referral",
    category: "REFERRAL",
  },
  REFERRAL_CLAIM: {
    code: "REFERRAL_CLAIM",
    label: "Saque de Referral",
    category: "REFERRAL",
  },
  REFERRAL_COMMISSION_CLAIM: {
    code: "REFERRAL_COMMISSION_CLAIM",
    label: "Saque de Comissão de Referral",
    category: "REFERRAL",
  },
  LINK_UPLINE: {
    code: "LINK_UPLINE",
    label: "Vínculo de Referência (Upline)",
    category: "REFERRAL",
  },
  REFERRAL_CODE_REGISTERED: {
    code: "REFERRAL_CODE_REGISTERED",
    label: "Registo de Código de Referência",
    category: "REFERRAL",
  },
  AIRDROP_CLAIM: {
    code: "AIRDROP_CLAIM",
    label: "Airdrop Claim",
    category: "REFERRAL",
  },
  AIRDROP_SERVICE_FEE: {
    code: "AIRDROP_SERVICE_FEE",
    label: "Taxa de Serviço Airdrop",
    category: "REFERRAL",
  },
  AIRDROP_REFERRAL: {
    code: "AIRDROP_REFERRAL",
    label: "Comissão de Referral Airdrop",
    category: "REFERRAL",
  },

  // ===== Cloud Wallet & Segurança =====
  WALLET_CREATED: {
    code: "WALLET_CREATED",
    label: "Cloud Wallet Criada",
    category: "WALLET_SECURITY",
  },
  WALLET_RECOVERY: {
    code: "WALLET_RECOVERY",
    label: "Recuperação de Carteira",
    category: "WALLET_SECURITY",
  },
  WALLET_FROZEN: {
    code: "WALLET_FROZEN",
    label: "Carteira Congelada",
    category: "WALLET_SECURITY",
  },
  WALLET_UNFROZEN: {
    code: "WALLET_UNFROZEN",
    label: "Carteira Descongelada",
    category: "WALLET_SECURITY",
  },
  SESSION_CREATED: {
    code: "SESSION_CREATED",
    label: "Sessão Criada",
    category: "WALLET_SECURITY",
  },
  SESSION_REVOKED: {
    code: "SESSION_REVOKED",
    label: "Sessão Revogada",
    category: "WALLET_SECURITY",
  },
  GAS_SPONSORSHIP_COMPLETED: {
    code: "GAS_SPONSORSHIP_COMPLETED",
    label: "Patrocínio de Gas Concluído",
    category: "WALLET_SECURITY",
  },
};

export const ACTIVITY_HASH_MAP: Record<string, ActivityMetadata> = Object.entries(
  RAW_ACTIVITY_DEFINITIONS
).reduce((acc, [rawKey, meta]) => {
  const hash = keccak256(stringToBytes(rawKey)).toLowerCase();
  acc[hash] = meta;
  return acc;
}, {} as Record<string, ActivityMetadata>);

export function resolveActivityMetadata(
  activityTypeHash?: string,
  fallbackLabel?: string
): ActivityMetadata {
  if (activityTypeHash) {
    const found = ACTIVITY_HASH_MAP[activityTypeHash.toLowerCase()];
    if (found) return found;
  }

  if (fallbackLabel && fallbackLabel.trim().length > 0) {
    const upperFallback = fallbackLabel.trim().toUpperCase();
    if (RAW_ACTIVITY_DEFINITIONS[upperFallback]) {
      return RAW_ACTIVITY_DEFINITIONS[upperFallback];
    }
    return {
      code: upperFallback,
      label: fallbackLabel,
      category: "OTHER",
    };
  }

  return {
    code: "UNKNOWN",
    label: "Atividade no Protocolo",
    category: "OTHER",
  };
}