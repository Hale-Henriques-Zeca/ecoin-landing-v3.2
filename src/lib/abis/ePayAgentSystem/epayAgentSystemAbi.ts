export const epayAgentSystemAbi = [
  {
    inputs: [
      { internalType: "address", name: "client", type: "address" },
      { internalType: "address", name: "token", type: "address" },
      { internalType: "uint256", name: "grossAmount", type: "uint256" },
    ],
    name: "depositToClient",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "agent", type: "address" },
      { internalType: "address", name: "token", type: "address" },
      { internalType: "uint256", name: "grossAmount", type: "uint256" },
    ],
    name: "withdrawViaAgent",
    outputs: [],
    stateMutability: "payable",
    type: "function",
  },
  {
    inputs: [{ internalType: "uint256", name: "grossAmount", type: "uint256" }],
    name: "previewOperation",
    outputs: [
      { internalType: "uint256", name: "netAmount", type: "uint256" },
      { internalType: "uint256", name: "feeAmount", type: "uint256" },
    ],
    stateMutability: "pure",
    type: "function",
  },
  {
    inputs: [],
    name: "operationNonce",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "token", type: "address" }],
    name: "isTokenEnabled",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [],
    name: "getEnabledTokens",
    outputs: [
      { internalType: "bool", name: "usdtActive", type: "bool" },
      { internalType: "bool", name: "eusdActive", type: "bool" },
      { internalType: "bool", name: "ecoinActive", type: "bool" },
      { internalType: "bool", name: "bnbActive", type: "bool" },
    ],
    stateMutability: "view",
    type: "function",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "opId", type: "uint256" },
      { indexed: true, internalType: "address", name: "agent", type: "address" },
      { indexed: true, internalType: "address", name: "client", type: "address" },
      { indexed: false, internalType: "address", name: "token", type: "address" },
      { indexed: false, internalType: "uint256", name: "grossAmount", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "netClientAmount", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "feeAmount", type: "uint256" },
    ],
    name: "AgentCashInProcessed",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "uint256", name: "opId", type: "uint256" },
      { indexed: true, internalType: "address", name: "client", type: "address" },
      { indexed: true, internalType: "address", name: "agent", type: "address" },
      { indexed: false, internalType: "address", name: "token", type: "address" },
      { indexed: false, internalType: "uint256", name: "grossAmount", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "netAgentAmount", type: "uint256" },
      { indexed: false, internalType: "uint256", name: "feeAmount", type: "uint256" },
    ],
    name: "ClientCashOutProcessed",
    type: "event",
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: "address", name: "token", type: "address" },
      { indexed: false, internalType: "bool", name: "enabled", type: "bool" },
    ],
    name: "TokenStatusUpdated",
    type: "event",
  },
] as const;

export const erc20ApproveAbi = [
  {
    inputs: [
      { internalType: "address", name: "owner", type: "address" },
      { internalType: "address", name: "spender", type: "address" },
    ],
    name: "allowance",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
  {
    inputs: [
      { internalType: "address", name: "spender", type: "address" },
      { internalType: "uint256", name: "amount", type: "uint256" },
    ],
    name: "approve",
    outputs: [{ internalType: "bool", name: "", type: "bool" }],
    stateMutability: "nonpayable",
    type: "function",
  },
  {
    inputs: [{ internalType: "address", name: "account", type: "address" }],
    name: "balanceOf",
    outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
    stateMutability: "view",
    type: "function",
  },
] as const;