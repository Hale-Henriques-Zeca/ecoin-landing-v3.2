import { createPublicClient, fallback, http } from "viem";
import { bsc } from "wagmi/chains";
import { NETWORK } from "../constants";

export const bscClient = createPublicClient({
  chain: bsc,
  transport: fallback([
    http("https://bsc-dataseed.binance.org"),
    http("https://bsc-dataseed1.defibit.io"),
    http("https://bsc-dataseed1.ninicoin.io"),
    http("https://bsc.publicnode.com"),
  ]),
});

export const blockchainService = {
  client: bscClient,
  network: NETWORK,
};