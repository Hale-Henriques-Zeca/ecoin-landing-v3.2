import { erc20Abi, formatUnits } from "viem";
import { bscClient } from "./blockchain.service";
import {
  CORPORATE_SWAP_ADDRESS,
  ECOIN_TOKEN_ADDRESS,
  LIQUIDITY_POOL_ADDRESS,
  USDT_TOKEN_ADDRESS,
} from "../constants";

export interface OnChainMarketMetrics {
  totalSupply: number;
  poolEcoinBalance: number;
  poolUsdtBalance: number;
}

export const pancakeService = {
  async getTokenSupply(
    tokenAddress: `0x${string}` = ECOIN_TOKEN_ADDRESS
  ): Promise<number> {
    try {
      const [supply, decimals] = await bscClient.multicall({
        allowFailure: false,
        contracts: [
          {
            address: tokenAddress,
            abi: erc20Abi,
            functionName: "totalSupply",
          },
          {
            address: tokenAddress,
            abi: erc20Abi,
            functionName: "decimals",
          },
        ],
      });

      return Number(formatUnits(supply, decimals));
    } catch (error) {
      console.error("Erro ao buscar Total Supply on-chain:", error);
      return 0;
    }
  },

  async getOnChainMetrics(): Promise<OnChainMarketMetrics> {
    try {
      const results = await bscClient.multicall({
        allowFailure: true,
        contracts: [
          {
            address: ECOIN_TOKEN_ADDRESS,
            abi: erc20Abi,
            functionName: "totalSupply",
          },
          {
            address: ECOIN_TOKEN_ADDRESS,
            abi: erc20Abi,
            functionName: "decimals",
          },
          {
            address: ECOIN_TOKEN_ADDRESS,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [LIQUIDITY_POOL_ADDRESS],
          },
          {
            address: USDT_TOKEN_ADDRESS,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [LIQUIDITY_POOL_ADDRESS],
          },
          {
            address: USDT_TOKEN_ADDRESS,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [CORPORATE_SWAP_ADDRESS],
          },
        ],
      });

      const supplyRaw =
        results[0].status === "success" ? results[0].result : 0n;
      const decimals =
        results[1].status === "success" ? Number(results[1].result) : 18;
      const poolEcoinRaw =
        results[2].status === "success" ? results[2].result : 0n;
      const poolUsdtRaw =
        results[3].status === "success" ? results[3].result : 0n;
      const swapUsdtRaw =
        results[4].status === "success" ? results[4].result : 0n;

      return {
        totalSupply: Number(formatUnits(supplyRaw, decimals)),
        poolEcoinBalance: Number(formatUnits(poolEcoinRaw, decimals)),
        poolUsdtBalance:
          Number(formatUnits(poolUsdtRaw, 18)) +
          Number(formatUnits(swapUsdtRaw, 18)),
      };
    } catch (error) {
      console.error("Erro ao consultar métricas on-chain da E-Coin:", error);
      return {
        totalSupply: 0,
        poolEcoinBalance: 0,
        poolUsdtBalance: 0,
      };
    }
  },
};