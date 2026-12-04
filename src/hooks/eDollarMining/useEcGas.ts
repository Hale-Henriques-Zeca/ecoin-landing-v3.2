"use client";

import { useEffect, useState } from "react";
import {
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { erc20Abi, maxUint256, formatUnits } from "viem";
import { bsc } from "wagmi/chains";
import { useQueryClient } from "@tanstack/react-query";

import { CONTRACTS } from "@/lib/contracts/contracts";
import { eDollarEcGasSaleAbi } from "@/lib/abis/eDollarMining/eDollarEcGasSaleAbi";
import { eDollarMiningStakingAbi } from "@/lib/abis/eDollarMining/eDollarMiningStakingAbi";
import { publicClient } from "@/lib/publicClient";

const ECGAS_SALE = CONTRACTS.ECGAS_SALE as `0x${string}`;
const STAKING = CONTRACTS.MINING_STAKING as `0x${string}`;

export function useEcGas(address?: `0x${string}`) {
  const { writeContractAsync } = useWriteContract();
  const queryClient = useQueryClient();

  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Leitura da capacidade de gás no contrato ECoinMiningStaking.preview(address)
  const { data: preview, refetch: refetchPreview } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "preview",
    args: address ? [address] : undefined,
    chainId: 56,
    query: {
      enabled: Boolean(address),
      refetchInterval: 10000,
    },
  });

  // Leitura global de volume de selos e total de selos emitidos
  const { data: volumeStatsRaw, refetch: refetchVolumeStats } =
    useReadContract({
      abi: eDollarEcGasSaleAbi,
      address: ECGAS_SALE,
      functionName: "getTotalVolumeStats",
      chainId: 56,
      query: {
        retry: false,
        refetchInterval: 15000,
      },
    });

  // Selos e volume do usuário conectado
  const { data: userSealsCountRaw } = useReadContract({
    abi: eDollarEcGasSaleAbi,
    address: ECGAS_SALE,
    functionName: "getUserGasPurchaseCount",
    args: address ? [address] : undefined,
    chainId: 56,
    query: {
      enabled: Boolean(address),
      refetchInterval: 15000,
    },
  });

  const { data: userGasPurchasedRaw } = useReadContract({
    abi: eDollarEcGasSaleAbi,
    address: ECGAS_SALE,
    functionName: "totalGasPurchasedByUser",
    args: address ? [address] : undefined,
    chainId: 56,
    query: {
      enabled: Boolean(address),
      refetchInterval: 15000,
    },
  });

  useEffect(() => {
    if (!isSuccess) return;
    refetchPreview();
    refetchVolumeStats();
    queryClient.invalidateQueries();
  }, [isSuccess, refetchPreview, refetchVolumeStats, queryClient]);

  async function buyGasUSDT(amount: bigint) {
    if (!address || !publicClient || amount <= 0n) return;

    const allowance = (await publicClient.readContract({
      address: CONTRACTS.USDT,
      abi: erc20Abi,
      functionName: "allowance",
      args: [address, ECGAS_SALE],
    })) as bigint;

    if (allowance < amount) {
      const approveHash = await writeContractAsync({
        address: CONTRACTS.USDT,
        abi: erc20Abi,
        functionName: "approve",
        args: [ECGAS_SALE, maxUint256],
        account: address,
        chain: bsc,
      });

      await publicClient.waitForTransactionReceipt({ hash: approveHash });
    }

    const hash = await writeContractAsync({
      address: ECGAS_SALE,
      abi: eDollarEcGasSaleAbi,
      functionName: "buyUSDT",
      args: [amount],
      account: address,
      chain: bsc,
      gas: 3_000_000n,
    });

    setTxHash(hash);
    return hash;
  }

  async function buyGasEUSD(amount: bigint) {
    if (!address || !publicClient || amount <= 0n) return;

    const allowance = (await publicClient.readContract({
      address: CONTRACTS.EUSD,
      abi: erc20Abi,
      functionName: "allowance",
      args: [address, ECGAS_SALE],
    })) as bigint;

    if (allowance < amount) {
      const approveHash = await writeContractAsync({
        address: CONTRACTS.EUSD,
        abi: erc20Abi,
        functionName: "approve",
        args: [ECGAS_SALE, maxUint256],
        account: address,
        chain: bsc,
      });

      await publicClient.waitForTransactionReceipt({ hash: approveHash });
    }

    const hash = await writeContractAsync({
      address: ECGAS_SALE,
      abi: eDollarEcGasSaleAbi,
      functionName: "buyEUSD",
      args: [amount],
      account: address,
      chain: bsc,
      gas: 3_000_000n,
    });

    setTxHash(hash);
    return hash;
  }

  const previewTuple = preview as
    | readonly [bigint, bigint, bigint, bigint, bigint, boolean]
    | undefined;

  const gasStats = {
    pendingUSDT: previewTuple?.[0] ?? 0n,
    pendingEUSD: previewTuple?.[1] ?? 0n,
    remainingCapacity: previewTuple?.[2] ?? 0n,
    usedCapacity: previewTuple?.[3] ?? 0n,
    maxCapacity: previewTuple?.[4] ?? 0n,
    willAccumulate: previewTuple?.[5] ?? false,
  };

  const volumeTuple = volumeStatsRaw as
    | readonly [bigint, bigint, bigint, bigint, bigint]
    | undefined;

  const totalVolumeCombined = volumeTuple
    ? Number(formatUnits(volumeTuple[0], 18))
    : 0;
  const totalVolumeUSDT = volumeTuple
    ? Number(formatUnits(volumeTuple[1], 18))
    : 0;
  const totalVolumeEUSD = volumeTuple
    ? Number(formatUnits(volumeTuple[2], 18))
    : 0;
  const totalSealsIssued = volumeTuple ? Number(volumeTuple[3]) : 0;
  const uniqueSealBuyers = volumeTuple ? Number(volumeTuple[4]) : 0;

  return {
    gasBalance: gasStats.remainingCapacity,
    preview,
    gasStats,

    totalVolumeCombined,
    totalVolumeUSDT,
    totalVolumeEUSD,
    totalSealsIssued,
    uniqueSealBuyers,
    userSealsCount: userSealsCountRaw ? Number(userSealsCountRaw) : 0,
    userGasPurchasedUSD: userGasPurchasedRaw
      ? Number(formatUnits(userGasPurchasedRaw as bigint, 18))
      : 0,

    buyGasUSDT,
    buyGasEUSD,

    gasPending: confirming,
    gasConfirmed: isSuccess,
  };
}