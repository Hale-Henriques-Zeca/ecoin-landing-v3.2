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
import { eCoinEcGasSaleAbi } from "@/lib/abis/eCoinMining/eCoinEcGasSaleAbi";
import { eCoinMiningStakingAbi } from "@/lib/abis/eCoinMining/eCoinMiningStakingAbi";
import { publicClient } from "@/lib/publicClient";

const ECOIN = CONTRACTS.ECOIN as `0x${string}`;
const ECGAS_SALE = CONTRACTS.ecGas_Sale_eCoin as `0x${string}`;
const STAKING = CONTRACTS.eCoin_Mining_Staking_eCoin as `0x${string}`;

export function useEcGas(address?: `0x${string}`) {
  const { writeContractAsync } = useWriteContract();
  const queryClient = useQueryClient();

  const [txHash, setTxHash] = useState<`0x${string}` | undefined>();

  const { isLoading: confirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // Saldo real de eCoin na carteira do usuário
  const { data: ecoinBalanceRaw, refetch: refetchECoinBalance } =
    useReadContract({
      abi: erc20Abi,
      address: ECOIN,
      functionName: "balanceOf",
      args: address ? [address] : undefined,
      chainId: 56,
      query: {
        enabled: Boolean(address),
        refetchInterval: 10000,
      },
    });

  // Leitura da capacidade de gás no contrato ECoinMiningStakingECoin.preview(address)
  const { data: preview, refetch: refetchPreview } = useReadContract({
    abi: eCoinMiningStakingAbi,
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
      abi: eCoinEcGasSaleAbi,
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
    abi: eCoinEcGasSaleAbi,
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
    abi: eCoinEcGasSaleAbi,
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
    refetchECoinBalance();
    refetchPreview();
    refetchVolumeStats();
    queryClient.invalidateQueries();
  }, [
    isSuccess,
    refetchECoinBalance,
    refetchPreview,
    refetchVolumeStats,
    queryClient,
  ]);

  async function buyGasECoin(amount: bigint) {
    if (!address || !publicClient || amount <= 0n) return;

    const allowance = (await publicClient.readContract({
      address: ECOIN,
      abi: erc20Abi,
      functionName: "allowance",
      args: [address, ECGAS_SALE],
    })) as bigint;

    if (allowance < amount) {
      const approveHash = await writeContractAsync({
        address: ECOIN,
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
      abi: eCoinEcGasSaleAbi,
      functionName: "buyECoin",
      args: [amount],
      account: address,
      chain: bsc,
    });

    setTxHash(hash);
    return hash;
  }

  const ecoinBalance = (ecoinBalanceRaw as bigint | undefined) ?? 0n;

  const previewTuple = preview as
    | readonly [bigint, bigint, bigint, bigint, boolean]
    | undefined;

  const gasStats = {
    pendingECoin: previewTuple?.[0] ?? 0n,
    remainingCapacity: previewTuple?.[1] ?? 0n,
    usedCapacity: previewTuple?.[2] ?? 0n,
    maxCapacity: previewTuple?.[3] ?? 0n,
    willAccumulate: previewTuple?.[4] ?? false,
  };

  const volumeTuple = volumeStatsRaw as
    | readonly [bigint, bigint, bigint]
    | undefined;

  const totalVolumeECoin = volumeTuple
    ? Number(formatUnits(volumeTuple[0], 18))
    : 0;
  const totalSealsIssued = volumeTuple ? Number(volumeTuple[1]) : 0;
  const uniqueSealBuyers = volumeTuple ? Number(volumeTuple[2]) : 0;

  return {
    ecoinBalance,
    gasBalance: gasStats.remainingCapacity,
    preview,
    gasStats,

    totalVolumeECoin,
    totalSealsIssued,
    uniqueSealBuyers,
    userSealsCount: userSealsCountRaw ? Number(userSealsCountRaw) : 0,
    userGasPurchasedECoin: userGasPurchasedRaw
      ? Number(formatUnits(userGasPurchasedRaw as bigint, 18))
      : 0,

    buyGasECoin,

    gasPending: confirming,
    gasConfirmed: isSuccess,
  };
}