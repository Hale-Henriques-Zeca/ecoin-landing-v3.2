"use client";

import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseUnits, formatUnits, erc20Abi, maxUint256 } from "viem";
import { bsc } from "wagmi/chains";
import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { CONTRACTS } from "@/lib/contracts/contracts";
import { eDollarMiningStakingAbi } from "@/lib/abis/eDollarMining/eDollarMiningStakingAbi";
import { publicClient } from "@/lib/publicClient";

const STAKING = CONTRACTS.MINING_STAKING as `0x${string}`;

export function useMiningStakingeDollar() {
  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const queryClient = useQueryClient();

  const [now, setNow] = useState(() => Date.now());
  const [approveHash, setApproveHash] = useState<`0x${string}`>();
  const [stakeHash, setStakeHash] = useState<`0x${string}`>();
  const [claimHash, setClaimHash] = useState<`0x${string}`>();
  const [unstakeHash, setUnstakeHash] = useState<`0x${string}`>();
  const [pingHash, setPingHash] = useState<`0x${string}`>();

  useEffect(() => {
    const interval = setInterval(() => {
      setNow(Date.now());
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  /* ================= READ ================= */

  const { data: totalStaked } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "totalStaked",
    chainId: 56,
  });

  const { data: totalEligibleStaked } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "totalEligibleStaked",
    chainId: 56,
  });

  const { data: totalStakers } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "totalStakers",
    chainId: 56,
  });

  const { data: rewardBufferUSDT } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "rewardBufferUSDT",
    chainId: 56,
  });

  const { data: rewardBufferEUSD } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "rewardBufferEUSD",
    chainId: 56,
  });

  const { data: totalClaimedUSDTRaw } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "totalClaimedUSDT",
    chainId: 56,
    query: { retry: false },
  });

  const { data: totalClaimedEUSDRaw } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "totalClaimedEUSD",
    chainId: 56,
    query: { retry: false },
  });

  const { data: userInfo } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "users",
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: !!address, refetchInterval: 5000 },
  });

  const { data: isMiningActiveRaw } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "isMiningActive",
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: !!address, refetchInterval: 5000 },
  });

  const { data: pending } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "pendingRewards",
    args: address ? [address] : undefined,
    chainId: 56,
    query: {
      enabled: !!address,
      refetchInterval: 5000,
    },
  });

  const { data: lastClaim } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "lastClaim",
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: !!address },
  });

  const { data: stakeTimestamp } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "stakeTimestamp",
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: !!address },
  });

  const { data: shareBP } = useReadContract({
    abi: eDollarMiningStakingAbi,
    address: STAKING,
    functionName: "userShareBP",
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: !!address },
  });

  const { data: walletBalanceRaw } = useReadContract({
    abi: erc20Abi,
    address: CONTRACTS.ECOIN,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: !!address },
  });

  /* ================= WRITE ================= */

  async function stake(amount: string) {
    if (!amount || !address || !publicClient) return;

    const bn = parseUnits(amount, 18);
    const ECOIN = CONTRACTS.ECOIN as `0x${string}`;

    const allowance = (await publicClient.readContract({
      address: ECOIN,
      abi: erc20Abi,
      functionName: "allowance",
      args: [address, STAKING],
    })) as bigint;

    if (allowance < bn) {
      setApproveHash(undefined);
      const appHash = await writeContractAsync({
        address: ECOIN,
        abi: erc20Abi,
        functionName: "approve",
        args: [STAKING, maxUint256],
        account: address,
        chain: bsc,
      });

      setApproveHash(appHash);
      await publicClient.waitForTransactionReceipt({ hash: appHash });
    }

    setStakeHash(undefined);
    const hash = await writeContractAsync({
      abi: eDollarMiningStakingAbi,
      address: STAKING,
      functionName: "stake",
      args: [bn],
      account: address,
      chain: bsc,
    });

    setStakeHash(hash);
    return hash;
  }

  async function stakeFor(beneficiary: `0x${string}`, amount: string) {
    if (!amount || !address || !beneficiary || !publicClient) return;

    const bn = parseUnits(amount, 18);
    const ECOIN = CONTRACTS.ECOIN as `0x${string}`;

    const allowance = (await publicClient.readContract({
      address: ECOIN,
      abi: erc20Abi,
      functionName: "allowance",
      args: [address, STAKING],
    })) as bigint;

    if (allowance < bn) {
      setApproveHash(undefined);
      const appHash = await writeContractAsync({
        address: ECOIN,
        abi: erc20Abi,
        functionName: "approve",
        args: [STAKING, maxUint256],
        account: address,
        chain: bsc,
      });

      setApproveHash(appHash);
      await publicClient.waitForTransactionReceipt({ hash: appHash });
    }

    setStakeHash(undefined);
    const hash = await writeContractAsync({
      abi: eDollarMiningStakingAbi,
      address: STAKING,
      functionName: "stakeFor",
      args: [beneficiary, bn],
      account: address,
      chain: bsc,
    });

    setStakeHash(hash);
    return hash;
  }

  async function unstake(amount: string) {
    if (!address) return;

    const bn = parseUnits(amount, 18);
    setUnstakeHash(undefined);

    const hash = await writeContractAsync({
      abi: eDollarMiningStakingAbi,
      address: STAKING,
      functionName: "unstake",
      args: [bn],
      account: address,
      chain: bsc,
    });

    setUnstakeHash(hash);
    return hash;
  }

  async function claim() {
    if (!address) return;

    setClaimHash(undefined);

    let gasLimit = 3_600_000n;
    if (publicClient) {
      try {
        const estimated = await publicClient.estimateContractGas({
          abi: eDollarMiningStakingAbi,
          address: STAKING,
          functionName: "claim",
          account: address,
        });
        const buffered = (estimated * 125n) / 100n;
        gasLimit = buffered > 3_600_000n ? buffered : 3_600_000n;
      } catch {
        gasLimit = 3_600_000n;
      }
    }

    const hash = await writeContractAsync({
      abi: eDollarMiningStakingAbi,
      address: STAKING,
      functionName: "claim",
      account: address,
      chain: bsc,
      gas: gasLimit,
    });

    setClaimHash(hash);
    return hash;
  }

  async function pingStream() {
    if (!address) return;

    setPingHash(undefined);
    const hash = await writeContractAsync({
      abi: eDollarMiningStakingAbi,
      address: STAKING,
      functionName: "pingStream",
      account: address,
      chain: bsc,
    });

    setPingHash(hash);
    return hash;
  }

  async function getMiningSessions() {
    if (!address || !publicClient) return [];

    const totalSessions = await publicClient.readContract({
      address: STAKING,
      abi: eDollarMiningStakingAbi,
      functionName: "miningSession",
      args: [address],
    });

    const rows = [];
    for (let i = 0; i <= Number(totalSessions); i++) {
      const session = await publicClient.readContract({
        address: STAKING,
        abi: eDollarMiningStakingAbi,
        functionName: "sessions",
        args: [address, BigInt(i)],
      });

      const isArray = Array.isArray(session);
      const startedAt = isArray ? session[0] : session.startedAt;
      const endedAt = isArray ? session[1] : session.endedAt;
      const gasPurchased = isArray ? session[2] : session.gasPurchased;
      const gasConsumed = isArray ? session[3] : session.gasConsumed;
      const claimedUSDT = isArray ? session[4] : session.claimedUSDT;
      const claimedEUSD = isArray ? session[5] : session.claimedEUSD;
      const completed = isArray ? session[6] : session.completed;

      if (completed) {
        rows.push({
          id: i,
          startedAt: startedAt ?? 0n,
          endedAt: endedAt ?? 0n,
          gasPurchased: gasPurchased ?? 0n,
          gasConsumed: gasConsumed ?? 0n,
          claimedUSDT: claimedUSDT ?? 0n,
          claimedEUSD: claimedEUSD ?? 0n,
          completed: Boolean(completed),
        });
      }
    }

    return rows.reverse();
  }

  const approveReceipt = useWaitForTransactionReceipt({ hash: approveHash });
  const stakeReceipt = useWaitForTransactionReceipt({ hash: stakeHash });
  const claimReceipt = useWaitForTransactionReceipt({ hash: claimHash });
  const unstakeReceipt = useWaitForTransactionReceipt({ hash: unstakeHash });
  const pingReceipt = useWaitForTransactionReceipt({ hash: pingHash });

  useEffect(() => {
    if (stakeReceipt.isSuccess) queryClient.invalidateQueries();
  }, [stakeReceipt.isSuccess, queryClient]);

  useEffect(() => {
    if (claimReceipt.isSuccess) queryClient.invalidateQueries();
  }, [claimReceipt.isSuccess, queryClient]);

  useEffect(() => {
    if (unstakeReceipt.isSuccess) queryClient.invalidateQueries();
  }, [unstakeReceipt.isSuccess, queryClient]);

  useEffect(() => {
    if (pingReceipt.isSuccess) queryClient.invalidateQueries();
  }, [pingReceipt.isSuccess, queryClient]);

  /* ================= CALCULATIONS ================= */

  const total = totalStaked ? Number(formatUnits(totalStaked, 18)) : 0;
  const eligibleTotal = totalEligibleStaked
    ? Number(formatUnits(totalEligibleStaked, 18))
    : 0;
  const userStake = userInfo ? Number(formatUnits(userInfo[0], 18)) : 0;
  const pendingFormatted = pending
    ? Number(formatUnits(pending[0], 18)) + Number(formatUnits(pending[1], 18))
    : 0;

  const walletBalance = walletBalanceRaw
    ? Number(formatUnits(walletBalanceRaw, 18))
    : 0;

  const share = shareBP ? Number(shareBP) / 100 : 0;

  const bufferUSDTNum = Number(formatUnits(rewardBufferUSDT ?? 0n, 18));
  const bufferEUSDNum = Number(formatUnits(rewardBufferEUSD ?? 0n, 18));
  const totalRewardBuffer = bufferUSDTNum + bufferEUSDNum;

  const claimedUSDTNum = Number(formatUnits(totalClaimedUSDTRaw ?? 0n, 18));
  const claimedEUSDNum = Number(formatUnits(totalClaimedEUSDRaw ?? 0n, 18));
  const totalDistributedStable = claimedUSDTNum + claimedEUSDNum;

  const streamPerHour = totalRewardBuffer / 24;

  const nowSec = now / 1000;
  const cooldownPassed = lastClaim
    ? nowSec > Number(lastClaim) + 600
    : true;
  const minStakeTimePassed = stakeTimestamp
    ? nowSec >= Number(stakeTimestamp) + 300
    : true;
  const canClaim =
    cooldownPassed && minStakeTimePassed && pendingFormatted > 0;

  return {
    total,
    totalEligibleStaked: eligibleTotal,
    totalStakers: Number(totalStakers ?? 0),

    walletBalance,
    userStake,
    isMiningActive: Boolean(isMiningActiveRaw),
    pending: pendingFormatted,
    share,

    streamPerHour,
    rewardBuffer: totalRewardBuffer,
    rewardBufferUSDT: bufferUSDTNum,
    rewardBufferEUSD: bufferEUSDNum,

    totalClaimedUSDT: claimedUSDTNum,
    totalClaimedEUSD: claimedEUSDNum,
    totalDistributedStable,

    canClaim,
    cooldownPassed,
    minStakeTimePassed,

    stake,
    stakeFor,
    unstake,
    claim,
    pingStream,
    getMiningSessions,

    approvePending: approveReceipt.isLoading,
    approveConfirmed: approveReceipt.isSuccess,
    stakePending: stakeReceipt.isLoading,
    stakeConfirmed: stakeReceipt.isSuccess,
    stakeError: stakeReceipt.isError,
    claimPending: claimReceipt.isLoading,
    claimConfirmed: claimReceipt.isSuccess,
    claimError: claimReceipt.isError,
    unstakePending: unstakeReceipt.isLoading,
    unstakeConfirmed: unstakeReceipt.isSuccess,
    unstakeError: unstakeReceipt.isError,
    pingPending: pingReceipt.isLoading,
    pingConfirmed: pingReceipt.isSuccess,
    pingError: pingReceipt.isError,
  };
}