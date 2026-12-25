export const ecosystemBuybackExecutorAbi = [
  {
    name: 'getExecutorMetrics',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [
      { name: '_totalBuybackUSDT', type: 'uint256' },
      { name: '_totalBuybackECoin', type: 'uint256' },
      { name: '_totalSellbackECoin', type: 'uint256' },
      { name: '_totalSellbackUSDT', type: 'uint256' },
      { name: '_lastBuybackTs', type: 'uint256' },
      { name: '_lastSellbackTs', type: 'uint256' },
      { name: '_maxSlippageBP', type: 'uint256' },
      { name: '_twapIntervalSeconds', type: 'uint256' },
      { name: '_flashBotActive', type: 'bool' },
      { name: '_twapBotActive', type: 'bool' },
      { name: '_tradeCount', type: 'uint256' },
    ],
  },
  {
    name: 'getRecentTrades',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'limit', type: 'uint256' }],
    outputs: [
      {
        type: 'tuple[]',
        components: [
          { name: 'tradeType', type: 'uint8' },
          { name: 'executor', type: 'address' },
          { name: 'amountIn', type: 'uint256' },
          { name: 'amountOut', type: 'uint256' },
          { name: 'timestamp', type: 'uint256' },
          { name: 'strategyNote', type: 'string' },
        ],
      },
    ],
  },
] as const;