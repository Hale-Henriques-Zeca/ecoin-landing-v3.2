export const corporateSwapQuoteAbi = [
  {
    inputs: [{ internalType: "uint256", name: "amountIn", type: "uint256" }],
    name: "previewBuy",
    outputs: [
      { internalType: "uint256", name: "buyerUSDT", type: "uint256" },
      { internalType: "uint256", name: "usdtToLiquidity", type: "uint256" },
      { internalType: "uint256", name: "usdtToCollector", type: "uint256" },
      { internalType: "uint256", name: "ecoinAmount", type: "uint256" },
      { internalType: "uint160", name: "sqrtPriceX96", type: "uint160" },
    ],
    stateMutability: "view",
    type: "function",
  },
] as const;