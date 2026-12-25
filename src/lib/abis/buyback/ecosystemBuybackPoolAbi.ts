export const ecosystemBuybackPoolAbi = [
  {
    name: 'getPoolStats',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'asset', type: 'address' }],
    outputs: [
      { name: 'currentBalance', type: 'uint256' },
      { name: 'totalIn', type: 'uint256' },
      { name: 'totalOut', type: 'uint256' },
      { name: 'totalDepositsCount', type: 'uint256' },
      { name: 'totalBuybacksCount', type: 'uint256' },
      { name: 'lastDeposit', type: 'uint256' },
      { name: 'lastBuyback', type: 'uint256' },
    ],
  },
  {
    name: 'getAssetBalance',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'asset', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
] as const;