export const eCoinEcGasSaleAbi = [
  /* ================= BUY ================= */

  {
    name: "buyECoin",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "amount",
        type: "uint256",
      },
    ],
    outputs: [],
  },

  /* ================= VIEW / STATE ================= */

  {
    name: "ecoinEnabled",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "bool",
      },
    ],
  },

  {
    name: "ecoin",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "address",
      },
    ],
  },

  {
    name: "collector",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "address",
      },
    ],
  },

  {
    name: "mining",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "address",
      },
    ],
  },

  {
    name: "activityRegistry",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "address",
      },
    ],
  },

  {
    name: "ACT_DEPOSIT",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "bytes32",
      },
    ],
  },

  {
    name: "SOURCE",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "bytes32",
      },
    ],
  },

  {
    name: "owner",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "address",
      },
    ],
  },

  /* ================= VOLUME, SEALS & RANKING VIEWS ================= */

  {
    name: "totalGasPurchased",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "uint256",
      },
    ],
  },

  {
    name: "totalSealsIssued",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "uint256",
      },
    ],
  },

  {
    name: "getTotalVolumeStats",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "totalECoinVolume",
        type: "uint256",
      },
      {
        name: "sealsIssued",
        type: "uint256",
      },
      {
        name: "uniqueBuyers",
        type: "uint256",
      },
    ],
  },

  {
    name: "isInBuyerList",
    type: "function",
    stateMutability: "view",
    inputs: [
      {
        name: "",
        type: "address",
      },
    ],
    outputs: [
      {
        name: "",
        type: "bool",
      },
    ],
  },

  {
    name: "totalGasPurchasedByUser",
    type: "function",
    stateMutability: "view",
    inputs: [
      {
        name: "",
        type: "address",
      },
    ],
    outputs: [
      {
        name: "",
        type: "uint256",
      },
    ],
  },

  {
    name: "getBuyerCount",
    type: "function",
    stateMutability: "view",
    inputs: [],
    outputs: [
      {
        name: "",
        type: "uint256",
      },
    ],
  },

  {
    name: "getBuyers",
    type: "function",
    stateMutability: "view",
    inputs: [
      {
        name: "offset",
        type: "uint256",
      },
      {
        name: "limit",
        type: "uint256",
      },
    ],
    outputs: [
      {
        name: "result",
        type: "address[]",
      },
    ],
  },

  {
    name: "getUserGasPurchaseCount",
    type: "function",
    stateMutability: "view",
    inputs: [
      {
        name: "user",
        type: "address",
      },
    ],
    outputs: [
      {
        name: "",
        type: "uint256",
      },
    ],
  },

  {
    name: "getUserGasPurchases",
    type: "function",
    stateMutability: "view",
    inputs: [
      {
        name: "user",
        type: "address",
      },
      {
        name: "offset",
        type: "uint256",
      },
      {
        name: "limit",
        type: "uint256",
      },
    ],
    outputs: [
      {
        name: "result",
        type: "tuple[]",
        components: [
          {
            name: "token",
            type: "address",
          },
          {
            name: "amount",
            type: "uint256",
          },
          {
            name: "capacityAdded",
            type: "uint256",
          },
          {
            name: "timestamp",
            type: "uint256",
          },
        ],
      },
    ],
  },

  /* ================= ADMIN / INITIALIZER ================= */

  {
    name: "initialize",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "_ecoin",
        type: "address",
      },
      {
        name: "_collector",
        type: "address",
      },
      {
        name: "_staking",
        type: "address",
      },
      {
        name: "owner_",
        type: "address",
      },
    ],
    outputs: [],
  },

  {
    name: "syncExistingBuyers",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "existing",
        type: "address[]",
      },
    ],
    outputs: [],
  },

  {
    name: "syncHistoricalVolumeAndSeals",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "historicalTotal",
        type: "uint256",
      },
      {
        name: "historicalSeals",
        type: "uint256",
      },
    ],
    outputs: [],
  },

  {
    name: "setECoinEnabled",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "enabled",
        type: "bool",
      },
    ],
    outputs: [],
  },

  {
    name: "setCollector",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "_collector",
        type: "address",
      },
    ],
    outputs: [],
  },

  {
    name: "setMining",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "_mining",
        type: "address",
      },
    ],
    outputs: [],
  },

  {
    name: "setActivityRegistry",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "_activityRegistry",
        type: "address",
      },
    ],
    outputs: [],
  },

  {
    name: "transferOwnership",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "newOwner",
        type: "address",
      },
    ],
    outputs: [],
  },

  {
    name: "renounceOwnership",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [],
    outputs: [],
  },

  {
    name: "upgradeTo",
    type: "function",
    stateMutability: "nonpayable",
    inputs: [
      {
        name: "newImplementation",
        type: "address",
      },
    ],
    outputs: [],
  },

  {
    name: "upgradeToAndCall",
    type: "function",
    stateMutability: "payable",
    inputs: [
      {
        name: "newImplementation",
        type: "address",
      },
      {
        name: "data",
        type: "bytes",
      },
    ],
    outputs: [],
  },

  /* ================= EVENTS ================= */

  {
    name: "CapacityPurchased",
    type: "event",
    anonymous: false,
    inputs: [
      {
        indexed: true,
        name: "user",
        type: "address",
      },
      {
        indexed: false,
        name: "ecoinAmount",
        type: "uint256",
      },
      {
        indexed: false,
        name: "capacityAdded",
        type: "uint256",
      },
    ],
  },

  {
    name: "ActivityRegistryUpdated",
    type: "event",
    anonymous: false,
    inputs: [
      {
        indexed: true,
        name: "registry",
        type: "address",
      },
    ],
  },
] as const;