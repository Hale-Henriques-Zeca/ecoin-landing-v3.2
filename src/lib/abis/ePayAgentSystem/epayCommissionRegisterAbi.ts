export const epayCommissionRegisterAbi = [
  {
    type: "function",
    name: "NATIVE_BNB",
    stateMutability: "view",
    inputs: [],
    outputs: [{ type: "address" }],
  },
  {
    type: "function",
    name: "pendingCommissions",
    stateMutability: "view",
    inputs: [
      { name: "agent", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "totalEarnedCommissions",
    stateMutability: "view",
    inputs: [
      { name: "agent", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "totalClaimedCommissions",
    stateMutability: "view",
    inputs: [
      { name: "agent", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "totalCashInCommissions",
    stateMutability: "view",
    inputs: [
      { name: "agent", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "totalCashOutCommissions",
    stateMutability: "view",
    inputs: [
      { name: "agent", type: "address" },
      { name: "token", type: "address" },
    ],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "getAgentBalances",
    stateMutability: "view",
    inputs: [
      { name: "agent", type: "address" },
      { name: "usdt", type: "address" },
      { name: "eusd", type: "address" },
      { name: "ecoin", type: "address" },
    ],
    outputs: [
      { name: "usdtBal", type: "uint256" },
      { name: "eusdBal", type: "uint256" },
      { name: "ecoinBal", type: "uint256" },
      { name: "bnbBal", type: "uint256" },
    ],
  },
  {
    type: "function",
    name: "getAgentCommissionHistoryCount",
    stateMutability: "view",
    inputs: [{ name: "agent", type: "address" }],
    outputs: [{ type: "uint256" }],
  },
  {
    type: "function",
    name: "getAgentCommissionHistory",
    stateMutability: "view",
    inputs: [
      { name: "agent", type: "address" },
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [
      {
        name: "result",
        type: "tuple[]",
        components: [
          { name: "token", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "client", type: "address" },
          { name: "isDeposit", type: "bool" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },
  {
    type: "function",
    name: "claimCommission",
    stateMutability: "nonpayable",
    inputs: [{ name: "token", type: "address" }],
    outputs: [],
  },
  {
    type: "event",
    name: "CommissionClaimed",
    inputs: [
      { name: "agent", type: "address", indexed: true },
      { name: "token", type: "address", indexed: true },
      { name: "grossAmount", type: "uint256", indexed: false },
    ],
  },
  {
    type: "event",
    name: "DetailedCommissionCredited",
    inputs: [
      { name: "entryId", type: "uint256", indexed: true },
      { name: "agent", type: "address", indexed: true },
      { name: "client", type: "address", indexed: true },
      { name: "token", type: "address", indexed: false },
      { name: "amount", type: "uint256", indexed: false },
      { name: "isDeposit", type: "bool", indexed: false },
      { name: "timestamp", type: "uint256", indexed: false },
    ],
  },
] as const;