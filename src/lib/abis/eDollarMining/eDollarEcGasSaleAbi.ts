export const eDollarEcGasSaleAbi = [
  /* ================= BUY ================= */

  {
    name: "buyUSDT",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: [],
  },

  {
    name: "buyEUSD",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "amount", type: "uint256" }],
    outputs: [],
  },

  /* ================= VIEW / STATE ================= */

  {
    name: "usdtEnabled",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "bool" }],
  },

  {
    name: "eusdEnabled",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "bool" }],
  },

  {
    name: "usdt",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },

  {
    name: "eusd",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },

  {
    name: "collector",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },

  {
    name: "mining",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },

  {
    name: "activityRegistry",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },

  {
    name: "ACT_DEPOSIT",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "bytes32" }],
  },

  {
    name: "SOURCE",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "bytes32" }],
  },

  {
    name: "owner",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "address" }],
  },

  /* ================= VOLUME, SEALS & RANKING VIEWS ================= */

  {
    name: "totalGasPurchased",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },

  {
    name: "totalGasPurchasedByToken",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },

  {
    name: "totalSealsIssued",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },

  {
    name: "getTotalVolumeStats",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      { name: "totalCombined", type: "uint256" },
      { name: "totalUSDTVolume", type: "uint256" },
      { name: "totalEUSDVolume", type: "uint256" },
      { name: "sealsIssued", type: "uint256" },
      { name: "uniqueBuyers", type: "uint256" },
    ],
  },

  {
    name: "isInBuyerList",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "bool" }],
  },

  {
    name: "totalGasPurchasedByUser",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },

  {
    name: "getBuyerCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [{ name: "", type: "uint256" }],
  },

  {
    name: "getBuyers",
    type: "function",
    stateMutability: "view",
    inputs: [
      { name: "offset", type: "uint256" },
      { name: "limit", type: "uint256" },
    ],
    outputs: [{ name: "result", type: "address[]" }],
  },

  {
    name: "getUserGasPurchaseCount",
    type: "function",
    stateMutability: "view",
    inputs: [{ name: "user", type: "address" }],
    outputs: [{ name: "", type: "uint256" }],
  },

  {
    name: "getUserGasPurchases",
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
          { name: "token", type: "address" },
          { name: "amount", type: "uint256" },
          { name: "capacityAdded", type: "uint256" },
          { name: "timestamp", type: "uint256" },
        ],
      },
    ],
  },

  /* ================= ADMIN / SYNC ================= */

  {
    name: "syncExistingBuyers",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "existing", type: "address[]" }],
    outputs: [],
  },

  {
    name: "syncHistoricalVolumeAndSeals",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      { name: "historicalTotal", type: "uint256" },
      { name: "historicalUSDT", type: "uint256" },
      { name: "historicalEUSD", type: "uint256" },
      { name: "historicalSeals", type: "uint256" },
    ],
    outputs: [],
  },

  {
    name: "setUSDTEnabled",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "enabled", type: "bool" }],
    outputs: [],
  },

  {
    name: "setEUSDEnabled",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "enabled", type: "bool" }],
    outputs: [],
  },

  {
    name: "setCollector",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "_collector", type: "address" }],
    outputs: [],
  },

  {
    name: "setMining",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "_mining", type: "address" }],
    outputs: [],
  },

  {
    name: "setActivityRegistry",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [{ name: "_activityRegistry", type: "address" }],
    outputs: [],
  },

  /* ================= EVENTS ================= */

  {
    name: "CapacityPurchased",
    type: "event",
    anonymous: false,
    inputs: [
      { indexed: true, name: "user", type: "address" },
      { indexed: false, name: "usdtAmount", type: "uint256" },
      { indexed: false, name: "capacityAdded", type: "uint256" },
    ],
  },

  {
    name: "ActivityRegistryUpdated",
    type: "event",
    anonymous: false,
    inputs: [{ indexed: true, name: "registry", type: "address" }],
  },
] as const;