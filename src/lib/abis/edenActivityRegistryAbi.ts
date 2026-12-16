export const EDEN_ACTIVITY_RECORDED_EVENT = {
  type: "event",
  name: "ActivityRecorded",
  inputs: [
    { indexed: true, name: "user", type: "address" },
    { indexed: true, name: "activityType", type: "bytes32" },
    { indexed: true, name: "token", type: "address" },
    { indexed: false, name: "amount", type: "uint256" },
    { indexed: false, name: "source", type: "address" },
    { indexed: false, name: "referenceId", type: "bytes32" },
    { indexed: false, name: "timestamp", type: "uint256" },
  ],
} as const;

export const edenActivityRegistryAbi = [
  // READ / MAPPINGS
  {
    type: "function",
    name: "activityCount",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "importedActivityCount",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },
  {
    type: "function",
    name: "authorizedRecorders",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },
  {
    type: "function",
    name: "owner",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },

  // ACTIVITY TYPE CONSTANTS (ON-CHAIN VIEW)
  ...[
    "ACTIVITY_DEPOSIT",
    "ACTIVITY_WITHDRAWAL",
    "ACTIVITY_STAKING",
    "ACTIVITY_UNSTAKE",
    "ACTIVITY_PROFIT",
    "ACTIVITY_REFERRAL",
    "ACTIVITY_REFERRAL_CLAIM",
    "ACTIVITY_CS_EMISSION",
    "ACTIVITY_CLAIM",
    "ACTIVITY_TRADING",
    "ACTIVITY_INVESTMENT",
    "ACTIVITY_REFERRAL_LINK",
    "ACTIVITY_REFERRAL_CODE_REGISTERED",
    "ACTIVITY_OFFICIAL_TOKEN_REGISTERED",
    "ACTIVITY_CUSTOM_TOKEN_ADDED",
    "ACTIVITY_CUSTOM_TOKEN_REMOVED",
    "ACTIVITY_CUSTOM_TOKEN_DETECTED",
    "ACTIVITY_CUSTOM_TOKEN_TRANSFERRED",
    "ACTIVITY_CUSTOM_TOKEN_APPROVED",
    "ACTIVITY_CONVERSION",
    "ACTIVITY_WALLET_RECOVERY",
    "ACTIVITY_SESSION_CREATED",
    "ACTIVITY_SESSION_REVOKED",
    "ACTIVITY_SESSION_CONSUMED",
    "ACTIVITY_SESSIONS_INVALIDATED",
    "ACTIVITY_CONTROLLER_AUTHORIZED",
    "ACTIVITY_CONTROLLER_PERMISSIONS_UPDATED",
    "ACTIVITY_CONTROLLER_REVOKED",
    "ACTIVITY_DEVICE_AUTHORIZED",
    "ACTIVITY_DEVICE_REVOKED",
    "ACTIVITY_WALLET_FROZEN",
    "ACTIVITY_WALLET_UNFROZEN",
    "ACTIVITY_GUARDIAN_STATUS_CHANGED",
    "ACTIVITY_SECURITY_OPERATOR_UPDATED",
    "ACTIVITY_WALLET_GUARDIAN_FACTORY_UPDATED",
    "ACTIVITY_GAS_SPONSORSHIP_AUTHORIZED",
    "ACTIVITY_GAS_SPONSORSHIP_COMPLETED",
    "ACTIVITY_TRANSFER",
    "ACTIVITY_SERVICE_FEE",
    "ACTIVITY_WALLET_CREATED",
    "ACTIVITY_WALLET_EXECUTED",
    "ACTIVITY_WALLET_BATCH_EXECUTED",
    "ACTIVITY_WALLET_SESSION_EXECUTED",
    "ACTIVITY_AIRDROP_CLAIM",
    "ACTIVITY_AIRDROP_SERVICE_FEE",
    "ACTIVITY_AIRDROP_REFERRAL",
    "ACTIVITY_PURCHASE",
    "ACTIVITY_REFERRAL_COMMISSION_CLAIM",
    "ACTIVITY_AGENT_COMMISSION",
    "ACTIVITY_AGENT_SALARY_COMMISSION",
    "ACTIVITY_SALARY_CLAIM",
    "ACTIVITY_EPAY_CASH_IN",
    "ACTIVITY_EPAY_CASH_OUT",
    "ACTIVITY_EPAY_CASH_IN_COMMISSION",
    "ACTIVITY_EPAY_CASH_OUT_COMMISSION",
    "ACTIVITY_AGENT_COMMISSION_WITHDRAW",
    "ACTIVITY_EPAY_MERCHANT_PAY",
    "ACTIVITY_EPAY_MERCHANT_RECEIVE",
    "ACTIVITY_MERCHANT_COMMISSION_CREDIT",
    "ACTIVITY_MERCHANT_COMMISSION_WITHDRAW",
    "ACTIVITY_MERCHANT_PRIZE_CLAIM",
    "ACTIVITY_MERCHANT_LEADER_COMMISSION",
  ].map((fnName) => ({
    type: "function" as const,
    name: fnName,
    stateMutability: "view" as const,
    inputs: [],
    outputs: [{ name: "", type: "bytes32" }],
  })),

  // NUMBER OF STORED ACTIVITIES
  {
    type: "function",
    name: "getUserActivityCount",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },

  // SINGLE ACTIVITY
  {
    type: "function",
    name: "getUserActivity",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "index", type: "uint256" },
    ],
    outputs: [
      {
        name: "",
        type: "tuple",
        components: [
          { name: "activityType", type: "bytes32" },
          { name: "token", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "source", type: "address" },
          { name: "referenceId", type: "bytes32" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },

  // PAGINATED HISTORY — NEWEST FIRST
  {
    type: "function",
    name: "getUserActivities",
    stateMutability: "view",
    inputs: [
      { name: "user", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        name: "result",
        type: "tuple[]",
        components: [
          { name: "activityType", type: "bytes32" },
          { name: "token", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "source", type: "address" },
          { name: "referenceId", type: "bytes32" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },

  // EVENTS
  {
    type: "event",
    name: "RecorderAuthorized",
    inputs: [
      { indexed: true, name: "recorder", type: "address" },
      { indexed: false, name: "allowed", type: "bool" },
    ],
  },
  EDEN_ACTIVITY_RECORDED_EVENT,
  {
    type: "event",
    name: "ReferralLinkRecorded",
    inputs: [
      { indexed: true, name: "upline", type: "address" },
      { indexed: true, name: "downline", type: "address" },
      { indexed: true, name: "referenceId", type: "bytes32" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
  },
  {
    type: "event",
    name: "ReferralCodeUsed",
    inputs: [
      { indexed: true, name: "upline", type: "address" },
      { indexed: true, name: "downline", type: "address" },
      { indexed: true, name: "codeHash", type: "bytes32" },
      { indexed: false, name: "code", type: "string" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
  },
  {
    type: "event",
    name: "ReferralCodeRegistered",
    inputs: [
      { indexed: true, name: "user", type: "address" },
      { indexed: true, name: "codeHash", type: "bytes32" },
      { indexed: false, name: "code", type: "string" },
      { indexed: false, name: "timestamp", type: "uint256" },
    ],
  },
  {
    type: "event",
    name: "HistoricalActivitiesImported",
    inputs: [
      { indexed: true, name: "user", type: "address" },
      { indexed: false, name: "quantity", type: "uint256" },
      { indexed: false, name: "newStoredCount", type: "uint256" },
    ],
  },
] as const;

export const EDEN_ACTIVITY_REGISTRY_ABI = edenActivityRegistryAbi;