export const epayAgentPrizePoolAbi = [
  // READS — ESTADO DO POOL & UTILIZADOR
  {
    type: "function",
    name: "NATIVE_BNB",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "address" }],
  },
  {
    type: "function",
    name: "STREAM_INTERVAL",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "tokenPools",
    stateMutability: "view",
    inputs: [{ name: "token", type: "address" }],
    outputs: [
      { name: "totalScore", type: "uint256" },
      { name: "accRewardPerShare", type: "uint256" },
      { name: "rewardBuffer", type: "uint256" },
      { name: "lastStream", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "leaderInfo",
    stateMutability: "view",
    inputs: [
      { name: "leader", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [
      { name: "score", type: "uint256" },
      { name: "rewardDebt", type: "uint256" },
      { name: "pendingReward", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "totalCommittedPerToken",
    stateMutability: "view",
    inputs: [{ name: "token", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "availablePrizeLiquidity",
    stateMutability: "view",
    inputs: [{ name: "token", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "pendingPrize",
    stateMutability: "view",
    inputs: [
      { name: "leader", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "leaderShareBP",
    stateMutability: "view",
    inputs: [
      { name: "leader", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "rewardRates",
    stateMutability: "view",
    inputs: [
      { name: "userAddr", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [
      { name: "rewardPerSecond", type: "uint256" },
      { name: "rewardPerMinute", type: "uint256" },
      { name: "rewardPerHour", type: "uint256" },
      { name: "rewardPerDay", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "projectedRewards",
    stateMutability: "view",
    inputs: [
      { name: "userAddr", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [
      { name: "next24hReward", type: "uint256" },
      { name: "next7dReward", type: "uint256" },
      { name: "next30dReward", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "getLeaderCount",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "getLeaders",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ name: "result", type: "address[]" }],
  },
  {
    type: "function",
    name: "getUserClaimCount",
    stateMutability: "view",
    inputs: [
      { name: "leader", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "getUserClaims",
    stateMutability: "view",
    inputs: [
      { name: "leader", type: "address" },
      { name: "token", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        name: "result",
        type: "tuple[]",
        components: [
          { name: "amount", type: "uint256" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },

  // WRITES — SAQUE & STREAM PING
  {
    type: "function",
    name: "claimPrize",
    stateMutability: "nonpayable",
    inputs: [{ name: "token", type: "address" }],
    outputs: [],
  },
  {
    type: "function",
    name: "pingStream",
    stateMutability: "nonpayable",
    inputs: [{ name: "token", type: "address" }],
    outputs: [],
  },

  // EVENTS
  {
    type: "event",
    name: "PrizeClaimed",
    inputs: [
      { name: "leader", type: "address", indexed: true },
      { name: "token", type: "address", indexed: true },
      { name: "grossAmount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "ScoreAndPrizeRecorded",
    inputs: [
      { name: "leader", type: "address", indexed: true },
      { name: "agent", type: "address", indexed: true },
      { name: "token", type: "address", indexed: true },
      { name: "addedScore", type: "uint256", indexed: false },
      { name: "injectedPrize", type: "uint256", indexed: false },
    ],
  },
] as const;