export const EPAY_MERCHANT_CONTRACTS = {
  MERCHANT_SYSTEM: (process.env.NEXT_PUBLIC_EPAY_MERCHANT_SYSTEM ||
    "0x0000000000000000000000000000000000000000") as `0x${string}`,
  FEE_COLLECTOR: (process.env.NEXT_PUBLIC_EPAY_MERCHANT_FEE_COLLECTOR ||
    "0x0000000000000000000000000000000000000000") as `0x${string}`,
  PRIZE_POOL: (process.env.NEXT_PUBLIC_EPAY_MERCHANT_PRIZE_POOL ||
    "0x0000000000000000000000000000000000000000") as `0x${string}`,
  COMMISSION_REGISTER: (process.env
    .NEXT_PUBLIC_EPAY_MERCHANT_COMMISSION_REGISTER ||
    "0x0000000000000000000000000000000000000000") as `0x${string}`,
  COMMISSION_COLLECTOR: (process.env
    .NEXT_PUBLIC_EPAY_MERCHANT_COMMISSION_COLLECTOR ||
    "0x0000000000000000000000000000000000000000") as `0x${string}`,

  /* ===================================================== */
  /*               OFFICIAL PAYMENT TOKENS                 */
  /* ===================================================== */
  EUSD: "0xF7543E5B4735C58a176269202847360aaDfA83C1" as `0x${string}`,
  EDOLLAR: "0xF7543E5B4735C58a176269202847360aaDfA83C1" as `0x${string}`,
  ECOIN: "0xDf69235019cc416dd5Be75dfc0eDc922aB4b5964" as `0x${string}`,
  USDT: "0x55d398326f99059fF775485246999027B3197955" as `0x${string}`,
  BNB: "0x0000000000000000000000000000000000000000" as `0x${string}`,
  NATIVE_BNB: "0x0000000000000000000000000000000000000000" as `0x${string}`,
} as const;

export const EPAY_MERCHANT_SYSTEM_ABI = [
  "function registerMerchant(string businessName, address leader) external",
  "function bindMerchantLeader(address leader) external",
  "function payMerchant(address merchant, address token, uint256 payAmount, string referenceMemo) external payable",
  "function merchantLeaderOf(address merchant) external view returns (address)",
  "function isRegisteredMerchant(address merchant) external view returns (bool)",
  "function merchantBusinessName(address merchant) external view returns (string)",
  "function calculatePaymentBreakdown(uint256 payAmount) external pure returns (uint256 clientFee, uint256 totalClientDebited, uint256 merchantFee, uint256 merchantNetReceived)",
  "function previewMerchantPayment(address client, address token, uint256 payAmount) external view returns (uint256 clientBalance, uint256 clientFee, uint256 totalRequired, uint256 merchantFee, uint256 merchantNetReceived, uint256 remainingAfterPayment, bool hasEnoughBalance, uint256 maxPayableAmount)",
  "function getClientPaymentCount(address client) external view returns (uint256)",
  "function getClientPayments(address client, uint256 offset, uint256 limit) external view returns (tuple(uint256 paymentId, address client, address merchant, address token, uint256 payAmount, uint256 clientFee, uint256 totalClientDebited, uint256 merchantFee, uint256 merchantNetReceived, uint256 timestamp, string referenceMemo)[])",
  "function getMerchantPaymentCount(address merchant) external view returns (uint256)",
  "function getMerchantPayments(address merchant, uint256 offset, uint256 limit) external view returns (tuple(uint256 paymentId, address client, address merchant, address token, uint256 payAmount, uint256 clientFee, uint256 totalClientDebited, uint256 merchantFee, uint256 merchantNetReceived, uint256 timestamp, string referenceMemo)[])",
  "function getEnabledTokens() external view returns (bool usdtActive, bool eusdActive, bool ecoinActive, bool bnbActive)",
] as const;

export const EPAY_MERCHANT_PRIZE_POOL_ABI = [
  "function claimPrize(address token) external",
  "function pendingPrize(address user, address token) external view returns (uint256)",
  "function userShareBP(address user, address token) external view returns (uint256)",
  "function participantInfo(address user, address token) external view returns (uint256 score, uint256 rewardDebt, uint256 pendingReward)",
  "function tokenPools(address token) external view returns (uint256 totalScore, uint256 accRewardPerShare, uint256 rewardBuffer, uint256 lastStream)",
  "function getParticipantCount() external view returns (uint256)",
] as const;

export const EPAY_MERCHANT_COMMISSION_REGISTER_ABI = [
  "function claimCommission(address token) external",
  "function getMerchantBalances(address merchant, address usdt, address eusd, address ecoin) external view returns (uint256 usdtBal, uint256 eusdBal, uint256 ecoinBal, uint256 bnbBal)",
  "function totalEarnedCommissions(address merchant, address token) external view returns (uint256)",
  "function totalClaimedCommissions(address merchant, address token) external view returns (uint256)",
  "function getMerchantCommissionHistoryCount(address merchant) external view returns (uint256)",
  "function getMerchantCommissionHistory(address merchant, uint256 offset, uint256 limit) external view returns (tuple(address token, uint256 amount, address client, uint256 timestamp)[])",
] as const;

export const ERC20_MINIMAL_ABI = [
  "function balanceOf(address account) external view returns (uint256)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function decimals() external view returns (uint8)",
] as const;