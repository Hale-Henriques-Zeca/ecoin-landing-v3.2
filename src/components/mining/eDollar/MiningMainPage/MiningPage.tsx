"use client";

import React, { useState } from "react";
import {
  useAccount,
  useDisconnect,
  useReadContracts,
  usePublicClient,
  useSwitchChain,
} from "wagmi";
import { bsc } from "wagmi/chains";
import { useQueryClient } from "@tanstack/react-query";
import { CONTRACTS } from "@/lib/contracts/contracts";
import { miningStakingAdminAbi } from "@/lib/abis/eDollarMining/miningStakingAdminAbi";
import { treasuryVaultAbi } from "@/lib/abis/treasuryVaultAbi";
import { eDollarEcGasSaleAbi } from "@/lib/abis/eDollarMining/eDollarEcGasSaleAbi";

import {
  ecGasStatusViewAbi,
  extractErrorMessage,
  AdminFeedbackState,
  ExecuteTxFn,
} from "@/components/mining/eDollar/MiningMainPage/Components/admin/eDollarProtocol/stablecoinAdminConfig";
import {
  AdminAccessGuard,
  AdminFeedbackBanner,
} from "@/components/mining/eDollar/MiningMainPage/Components/admin/StablecoinSharedUI";
import { StablecoinHeaderAndMetrics } from "@/components/mining/eDollar/MiningMainPage/Components/admin/StablecoinHeaderAndMetrics";
import { TreasuryVaultPanel } from "@/components/mining/eDollar/MiningMainPage/Components/admin/TreasuryVaultPanel";
import { SecurityControlsPanel } from "@/components/mining/eDollar/MiningMainPage/Components/admin/SecurityControlsPanel";
import { MiningRewardsPanel } from "@/components/mining/eDollar/MiningMainPage/Components/admin/MiningRewardsPanel";
import { EcGasEnginePanel } from "@/components/mining/eDollar/MiningMainPage/Components/admin/EcGasEnginePanel";
import { DepositTokenControlsPanel } from "@/components/mining/eDollar/MiningMainPage/Components/admin/DepositTokenControlsPanel";
import { AuthorizedInjectorsPanel } from "@/components/mining/eDollar/MiningMainPage/Components/admin/AuthorizedInjectorsPanel";
import { ProtocolStatusPanel } from "@/components/mining/eDollar/MiningMainPage/Components/admin/ProtocolStatusPanel";

export default function AdminPage() {
  const { address, isConnected, chain } = useAccount();
  const { disconnect } = useDisconnect();
  const { switchChain } = useSwitchChain();
  const publicClient = usePublicClient({ chainId: bsc.id });
  const queryClient = useQueryClient();

  const treasuryAddress = CONTRACTS.TREASURY as `0x${string}`;
  const miningStakingAddress = CONTRACTS.MINING_STAKING as `0x${string}`;
  const ecGasSaleAddress = CONTRACTS.ECGAS_SALE as `0x${string}`;
  const usdtAddress = CONTRACTS.USDT as `0x${string}`;
  const eusdAddress = CONTRACTS.EUSD as `0x${string}`;
  const ecoinAddress = CONTRACTS.ECOIN as `0x${string}`;
  const configOwnerAddress = CONTRACTS.MINING_OWNER.toLowerCase();

  const isCorrectChain = chain?.id === bsc.id;
  const enabledQuery = isConnected && isCorrectChain;

  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [feedback, setFeedback] = useState<AdminFeedbackState>(null);

  /* ================= LEITURAS MULTICALL ON-CHAIN ================= */

  const baseReads = [
    // [0] Mining Staking Owner
    {
      address: miningStakingAddress,
      abi: miningStakingAdminAbi,
      functionName: "owner",
      chainId: bsc.id,
    },
    // [1] Treasury Vault Owner
    {
      address: treasuryAddress,
      abi: treasuryVaultAbi,
      functionName: "owner",
      chainId: bsc.id,
    },
    // [2] Treasury USDT Balance
    {
      address: treasuryAddress,
      abi: treasuryVaultAbi,
      functionName: "balanceOf",
      args: [usdtAddress],
      chainId: bsc.id,
    },
    // [3] Treasury EUSD Balance
    {
      address: treasuryAddress,
      abi: treasuryVaultAbi,
      functionName: "balanceOf",
      args: [eusdAddress],
      chainId: bsc.id,
    },
    // [4] Treasury ECOIN Balance
    {
      address: treasuryAddress,
      abi: treasuryVaultAbi,
      functionName: "balanceOf",
      args: [ecoinAddress],
      chainId: bsc.id,
    },
    // [5] Treasury Native BNB Balance
    {
      address: treasuryAddress,
      abi: treasuryVaultAbi,
      functionName: "bnbBalance",
      chainId: bsc.id,
    },
    // [6] Mining Total Staked
    {
      address: miningStakingAddress,
      abi: miningStakingAdminAbi,
      functionName: "totalStaked",
      chainId: bsc.id,
    },
    // [7] Mining USDT Reward Buffer
    {
      address: miningStakingAddress,
      abi: miningStakingAdminAbi,
      functionName: "rewardBufferUSDT",
      chainId: bsc.id,
    },
    // [8] Mining EUSD Reward Buffer
    {
      address: miningStakingAddress,
      abi: miningStakingAdminAbi,
      functionName: "rewardBufferEUSD",
      chainId: bsc.id,
    },
    // [9] ecGas Rate
    {
      address: ecGasSaleAddress,
      abi: eDollarEcGasSaleAbi,
      functionName: "rate",
      chainId: bsc.id,
    },
    // [10] ecGas USDT Enabled
    {
      address: ecGasSaleAddress,
      abi: ecGasStatusViewAbi,
      functionName: "usdtEnabled",
      chainId: bsc.id,
    },
    // [11] ecGas EUSD Enabled
    {
      address: ecGasSaleAddress,
      abi: ecGasStatusViewAbi,
      functionName: "eusdEnabled",
      chainId: bsc.id,
    },
  ] as const;

  const userReads = address
    ? ([
        // [12] Mining Authorized Injector
        {
          address: miningStakingAddress,
          abi: miningStakingAdminAbi,
          functionName: "authorizedInjectors",
          args: [address],
          chainId: bsc.id,
        },
        // [13] Treasury Authorized Spender
        {
          address: treasuryAddress,
          abi: treasuryVaultAbi,
          functionName: "authorizedSpenders",
          args: [address],
          chainId: bsc.id,
        },
        // [14] Treasury Authorized Caller
        {
          address: treasuryAddress,
          abi: treasuryVaultAbi,
          functionName: "authorizedCallers",
          args: [address],
          chainId: bsc.id,
        },
      ] as const)
    : ([] as const);

  const {
    data: reads,
    isLoading: isLoadingReads,
    refetch: refetchAllContractReads,
  } = useReadContracts({
    contracts: [...baseReads, ...userReads],
    query: {
      enabled: enabledQuery,
      refetchInterval: 15_000,
    },
  });

  /* ================= CONTROLE DE ACESSO ON-CHAIN ================= */

  const stakingOwner =
    reads?.[0]?.status === "success"
      ? String(reads[0].result).toLowerCase()
      : "";
  const treasuryOwner =
    reads?.[1]?.status === "success"
      ? String(reads[1].result).toLowerCase()
      : "";

  const isCurrentAddressInjector =
    address && reads?.[12]?.status === "success"
      ? Boolean(reads[12].result)
      : false;
  const isCurrentAddressSpender =
    address && reads?.[13]?.status === "success"
      ? Boolean(reads[13].result)
      : false;

  const normalizedUser = address?.toLowerCase();

  const isOwner = Boolean(
    isConnected &&
      normalizedUser &&
      (normalizedUser === stakingOwner ||
        normalizedUser === treasuryOwner ||
        normalizedUser === configOwnerAddress)
  );

  const isAuthorizedOperator =
    isOwner || isCurrentAddressInjector || isCurrentAddressSpender;

  /* ================= SYNC & EXECUTOR CENTRAL DE TRANSAÇÕES ================= */

  async function syncAllReads() {
    setIsRefreshing(true);
    try {
      await Promise.all([
        refetchAllContractReads(),
        queryClient.invalidateQueries(),
      ]);
    } finally {
      setIsRefreshing(false);
    }
  }

  const executeTx: ExecuteTxFn = async (
    actionKey,
    successLabel,
    fn,
    onSuccessReset
  ) => {
    try {
      setFeedback(null);
      setBusyAction(actionKey);
      const hash = await fn();
      if (publicClient) {
        await publicClient.waitForTransactionReceipt({ hash });
      }
      await syncAllReads();
      onSuccessReset?.();
      setFeedback({
        type: "success",
        message: successLabel,
        txHash: hash,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        message: extractErrorMessage(err),
      });
    } finally {
      setBusyAction(null);
    }
  };

  /* ================= BLOQUEIOS DE ACESSO ================= */

  if (
    !isConnected ||
    !isCorrectChain ||
    (!isLoadingReads && !isAuthorizedOperator)
  ) {
    return (
      <AdminAccessGuard
        isConnected={isConnected}
        isCorrectChain={isCorrectChain}
        isCheckingPermission={isLoadingReads}
        isAuthorizedOperator={isAuthorizedOperator}
        address={address}
        onSwitchChain={() => switchChain?.({ chainId: bsc.id })}
        onDisconnect={() => disconnect()}
      />
    );
  }

  /* ================= VALORES NORMALIZADOS ================= */

  const treasuryUSDTBN =
    reads?.[2]?.status === "success" ? (reads[2].result as bigint) : 0n;
  const treasuryEUSDBN =
    reads?.[3]?.status === "success" ? (reads[3].result as bigint) : 0n;
  const treasuryECOINBN =
    reads?.[4]?.status === "success" ? (reads[4].result as bigint) : 0n;
  const totalStakedBN =
    reads?.[6]?.status === "success" ? (reads[6].result as bigint) : 0n;
  const rewardUSDTBN =
    reads?.[7]?.status === "success" ? (reads[7].result as bigint) : 0n;
  const rewardEUSDBN =
    reads?.[8]?.status === "success" ? (reads[8].result as bigint) : 0n;
  const gasRateBN =
    reads?.[9]?.status === "success" ? (reads[9].result as bigint) : 0n;

  const usdtEnabled =
    reads?.[10]?.status === "success" ? Boolean(reads[10].result) : undefined;
  const eusdEnabled =
    reads?.[11]?.status === "success" ? Boolean(reads[11].result) : undefined;

  return (
    <div className="w-full space-y-6 sm:space-y-8 overflow-x-hidden">
      {/* CABEÇALHO & KPIs GLOBAIS */}
      <StablecoinHeaderAndMetrics
        isOwner={isOwner}
        isCurrentAddressInjector={isCurrentAddressInjector}
        isRefreshing={isRefreshing}
        onSyncAll={syncAllReads}
        treasuryUSDTBN={treasuryUSDTBN}
        treasuryEUSDBN={treasuryEUSDBN}
        treasuryECOINBN={treasuryECOINBN}
        totalStakedBN={totalStakedBN}
        gasRateBN={gasRateBN}
      />

      {/* BANNER DE FEEDBACK ON-CHAIN */}
      <AdminFeedbackBanner
        feedback={feedback}
        onClose={() => setFeedback(null)}
      />

      {/* PAINÉIS MODULARIZADOS DE ADMINISTRAÇÃO */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 sm:gap-8">
        <TreasuryVaultPanel
          treasuryAddress={treasuryAddress}
          usdtAddress={usdtAddress}
          eusdAddress={eusdAddress}
          ecoinAddress={ecoinAddress}
          treasuryUSDTBN={treasuryUSDTBN}
          treasuryEUSDBN={treasuryEUSDBN}
          treasuryECOINBN={treasuryECOINBN}
          busyAction={busyAction}
          onFeedback={setFeedback}
          executeTx={executeTx}
        />

        <SecurityControlsPanel
          treasuryAddress={treasuryAddress}
          dailyLimitBN={0n}
          withdrawnTodayBN={0n}
          busyAction={busyAction}
          onFeedback={setFeedback}
          executeTx={executeTx}
        />

        <MiningRewardsPanel
          miningStakingAddress={miningStakingAddress}
          usdtAddress={usdtAddress}
          eusdAddress={eusdAddress}
          rewardUSDTBN={rewardUSDTBN}
          rewardEUSDBN={rewardEUSDBN}
          busyAction={busyAction}
          onFeedback={setFeedback}
          executeTx={executeTx}
        />

        <EcGasEnginePanel
          ecGasSaleAddress={ecGasSaleAddress}
          gasRateBN={gasRateBN}
          busyAction={busyAction}
          onFeedback={setFeedback}
          executeTx={executeTx}
        />

        <DepositTokenControlsPanel
          ecGasSaleAddress={ecGasSaleAddress}
          usdtEnabled={usdtEnabled}
          eusdEnabled={eusdEnabled}
          busyAction={busyAction}
          executeTx={executeTx}
        />

        <AuthorizedInjectorsPanel
          miningStakingAddress={miningStakingAddress}
          busyAction={busyAction}
          onFeedback={setFeedback}
          executeTx={executeTx}
        />

        <ProtocolStatusPanel
          treasuryAddress={treasuryAddress}
          miningStakingAddress={miningStakingAddress}
          ecGasSaleAddress={ecGasSaleAddress}
          usdtAddress={usdtAddress}
          eusdAddress={eusdAddress}
          busyAction={busyAction}
        />
      </div>
    </div>
  );
}