export const eDollarMiningStakingAbi = [
  /* ================= USER ACTIONS ================= */

  {
    name: "stake",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: [],
  },

  {
    name: "stakeFor",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "user", type: "address" },
      { name: "amount", type: "uint256" },
    ],
    outputs: [],
  },

  {
    name: "unstake",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: [],
  },

  {
    name: "claim",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },

  {
    name: "streamRewards",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },

  {
    name: "pingStream",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },

  /* ================= GLOBAL VIEWS ================= */

  {
    name: "totalStaked",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "totalEligibleStaked",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "totalEligibleStakedSupply",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "totalStakers",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "rewardBufferUSDT",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "rewardBufferEUSD",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "availableRewardLiquidity",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "availUSDT", type: "uint256" },
      { name: "availEUSD", type: "uint256" },
    ],
  },

  {
    name: "totalClaimedUSDT",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "totalClaimedEUSD",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "totalDistributedToShareholders",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "totalCombined", type: "uint256" },
      { name: "usdtDistributed", type: "uint256" },
      { name: "eusdDistributed", type: "uint256" },
    ],
  },

  {
    name: "lastStream",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "streamRate",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "CLAIM_COOLDOWN",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "MIN_STAKE_TIME",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    type: "function",
    name: "owner",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "address" }],
  },

  /* ================= RANKING VIEWS ================= */

  {
    name: "isInStakerList",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "bool" }],
  },

  {
    name: "getStakerCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "getStakers",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ name: "result", type: "address[]" }],
  },

  {
    name: "getUserClaimCount",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "getUserClaims",
    type: "function",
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
          { name: "usdtAmount", type: "uint256" },
          { name: "eusdAmount", type: "uint256" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },

  /* ================= USER VIEWS ================= */

  {
    name: "pendingRewards",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "userAddr", type: "address" }],
    outputs: [
      { name: "usdt", type: "uint256" },
      { name: "eusd", type: "uint256" },
    ],
  },

  {
    name: "userShareBP",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "preview",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "userAddr", type: "address" }],
    outputs: [
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "bool" },
    ],
  },

  {
    name: "rewardRates",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "userAddr", type: "address" }],
    outputs: [
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
    ],
  },

  {
    name: "projectedRewards",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "userAddr", type: "address" }],
    outputs: [
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
      { type: "uint256" },
    ],
  },

  {
    name: "users",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [
      { name: "amount", type: "uint256" },
      { name: "rewardDebtUSDT", type: "uint256" },
      { name: "rewardDebtEUSD", type: "uint256" },
      { name: "pendingUSDT", type: "uint256" },
      { name: "pendingEUSD", type: "uint256" },
    ],
  },

  {
    name: "isStaker",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "bool" }],
  },

  {
    name: "isMiningActive",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "bool" }],
  },

  {
    name: "gasCapacity",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "gasConsumed",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "gasPurchasedUSDT",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "lastClaim",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "stakeTimestamp",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "miningSession",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ type: "uint256" }],
  },

  {
    name: "sessions",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "", type: "address" },
      { name: "", type: "uint256" },
    ],
    outputs: [
      { name: "startedAt", type: "uint256" },
      { name: "endedAt", type: "uint256" },
      { name: "gasPurchased", type: "uint256" },
      { name: "gasConsumed", type: "uint256" },
      { name: "claimedUSDT", type: "uint256" },
      { name: "claimedEUSD", type: "uint256" },
      { name: "completed", type: "bool" },
    ],
  },

  /* ================= ADMIN / SYNC ================= */

  {
    name: "syncTotalClaimed",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "historicalUSDT", type: "uint256" },
      { name: "historicalEUSD", type: "uint256" },
    ],
    outputs: [],
  },

  {
    name: "syncRewardBuffers",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },

  {
    name: "syncExistingStakers",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "existing", type: "address[]" }],
    outputs: [],
  },

  /* ================= EVENTS ================= */

  {
    type: "event",
    name: "MiningSessionCompleted",
    inputs: [
      { indexed: true, name: "user", type: "address" },
      { indexed: true, name: "sessionId", type: "uint256" },
      { indexed: false, name: "gasUsed", type: "uint256" },
      { indexed: false, name: "usdtClaimed", type: "uint256" },
      { indexed: false, name: "eusdClaimed", type: "uint256" },
      { indexed: false, name: "startedAt", type: "uint256" },
      { indexed: false, name: "endedAt", type: "uint256" },
    ],
  },
] as const;