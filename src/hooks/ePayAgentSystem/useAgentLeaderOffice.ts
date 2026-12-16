'use client';

import { useCallback, useMemo, useState } from 'react';
import {
  useAccount,
  usePublicClient,
  useReadContracts,
  useWriteContract,
} from 'wagmi';
import { formatUnits, keccak256, stringToBytes } from 'viem';
import { bsc } from '@/lib/chains';
import { CONTRACTS } from '@/config/dexContracts';
import {
  EPAY_HUB_CONTRACTS,
  EPAY_TOKENS,
} from '@/lib/contracts/ePayHubContracts';

export type LeaderTokenKey = 'USDT' | 'EUSD' | 'ECOIN' | 'BNB';

export interface LeaderTokenConfig {
  key: LeaderTokenKey;
  symbol: string;
  name: string;
  address: `0x${string}`;
  decimals: number;
  icon: string;
}

export const LEADER_TOKENS: LeaderTokenConfig[] = [
  {
    key: 'USDT',
    symbol: 'USDT',
    name: 'Tether USD',
    address: EPAY_TOKENS.USDT,
    decimals: 18,
    icon: '/crypto/usdt2.png',
  },
  {
    key: 'EUSD',
    symbol: 'E-USD',
    name: 'EdenKingDom Dollar',
    address: EPAY_TOKENS.EUSD,
    decimals: 18,
    icon: '/crypto/edollar.png',
  },
  {
    key: 'ECOIN',
    symbol: 'eCoin',
    name: 'EdenKingDom Coin',
    address: EPAY_TOKENS.ECOIN,
    decimals: 18,
    icon: '/crypto/ecoin1.png',
  },
  {
    key: 'BNB',
    symbol: 'BNB',
    name: 'BNB Smart Chain',
    address: EPAY_TOKENS.BNB,
    decimals: 18,
    icon: '/crypto/bnb.png',
  },
];

export const UNIFIED_REFERRAL_ADDRESS =
  CONTRACTS.REFERRAL as `0x${string}`;

export const PRIZE_POOL_ADDRESS = EPAY_HUB_CONTRACTS.EPayAgentPrizePool;

export const FEE_COLLECTOR_ADDRESS = EPAY_HUB_CONTRACTS.EPayAgentFeeCollector;

export const COMMISSION_COLLECTOR_ADDRESS =
  EPAY_HUB_CONTRACTS.EPayCommissionCollector;

export const SOURCE_AGENT_COMMISSION = keccak256(
  stringToBytes('AGENT_COMMISSION')
);
export const SOURCE_AGENT_SALARY_COMMISSION = keccak256(
  stringToBytes('AGENT_SALARY_COMMISSION')
);

export const unifiedReferralLeaderAbi = [
  {
    inputs: [{ internalType: 'address', name: 'user', type: 'address' }],
    name: 'getNetworkStats',
    outputs: [
      { internalType: 'uint256', name: 'l1Count', type: 'uint256' },
      { internalType: 'uint256', name: 'l2Count', type: 'uint256' },
      { internalType: 'uint256', name: 'l3Count', type: 'uint256' },
      { internalType: 'uint256', name: 'totalMembers', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'address', name: 'token', type: 'address' },
    ],
    name: 'getRewardsByLevel',
    outputs: [
      { internalType: 'uint256', name: 'l1Reward', type: 'uint256' },
      { internalType: 'uint256', name: 'l2Reward', type: 'uint256' },
      { internalType: 'uint256', name: 'l3Reward', type: 'uint256' },
      { internalType: 'uint256', name: 'totalEarned', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'address', name: 'token', type: 'address' },
    ],
    name: 'getPendingReward',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: '', type: 'address' },
      { internalType: 'address', name: '', type: 'address' },
      { internalType: 'bytes32', name: '', type: 'bytes32' },
    ],
    name: 'rewardsBySource',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'user', type: 'address' }],
    name: 'getUserReferralRewardCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'uint256', name: 'offset', type: 'uint256' },
      { internalType: 'uint256', name: 'limit', type: 'uint256' },
    ],
    name: 'getUserReferralRewards',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'token', type: 'address' },
          { internalType: 'uint256', name: 'amount', type: 'uint256' },
          { internalType: 'bytes32', name: 'source', type: 'bytes32' },
          { internalType: 'uint8', name: 'level', type: 'uint8' },
          { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
        ],
        internalType: 'struct UnifiedReferralV2.ReferralRewardItem[]',
        name: 'result',
        type: 'tuple[]',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'user', type: 'address' }],
    name: 'getUserReferralLinkCount',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'uint256', name: 'offset', type: 'uint256' },
      { internalType: 'uint256', name: 'limit', type: 'uint256' },
    ],
    name: 'getUserReferralLinks',
    outputs: [
      {
        components: [
          { internalType: 'address', name: 'invitee', type: 'address' },
          { internalType: 'uint8', name: 'level', type: 'uint8' },
          { internalType: 'uint256', name: 'timestamp', type: 'uint256' },
        ],
        internalType: 'struct UnifiedReferralV2.ReferralLinkItem[]',
        name: 'result',
        type: 'tuple[]',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'token', type: 'address' }],
    name: 'claim',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;

export const prizePoolScoreAbi = [
  {
    inputs: [
      { internalType: 'address', name: 'leader', type: 'address' },
      { internalType: 'address', name: 'token', type: 'address' },
    ],
    name: 'leaderInfo',
    outputs: [
      { internalType: 'uint256', name: 'score', type: 'uint256' },
      { internalType: 'uint256', name: 'rewardDebt', type: 'uint256' },
      { internalType: 'uint256', name: 'pendingReward', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export interface LeaderTokenMetrics {
  config: LeaderTokenConfig;
  pendingRaw: bigint;
  pendingFormatted: number;
  l1EarnedFormatted: number;
  l2EarnedFormatted: number;
  l3EarnedFormatted: number;
  totalEarnedFormatted: number;
  agentOpsCommissionFormatted: number; // SOURCE_AGENT_COMMISSION (1% op split)
  agentSalaryCommissionFormatted: number; // SOURCE_AGENT_SALARY_COMMISSION (30% claim fee split)
  volumeScoreFormatted: number; // EPayAgentPrizePool leaderInfo.score
}

export interface LeaderRewardHistoryRow {
  tokenKey: LeaderTokenKey;
  symbol: string;
  amountFormatted: number;
  sourceLabel: string;
  sourceType: 'AGENT_COMMISSION' | 'AGENT_SALARY_COMMISSION' | 'OTHER';
  level: number;
  timestamp: number;
}

export interface LeaderMemberRow {
  invitee: string;
  level: number;
  timestamp: number;
}

export function useAgentLeaderOffice() {
  const { address, isConnected } = useAccount();
  const publicClient = usePublicClient({ chainId: bsc.id });
  const { writeContractAsync } = useWriteContract();

  const [claimingToken, setClaimingToken] = useState<LeaderTokenKey | null>(
    null
  );
  const [txError, setTxError] = useState<string | null>(null);
  const [lastTxHash, setLastTxHash] = useState<string | null>(null);

  const contracts = useMemo(() => {
    if (!address) return [];

    const baseCalls = [
      {
        address: UNIFIED_REFERRAL_ADDRESS,
        abi: unifiedReferralLeaderAbi,
        functionName: 'getNetworkStats' as const,
        args: [address] as const,
        chainId: bsc.id,
      },
      {
        address: UNIFIED_REFERRAL_ADDRESS,
        abi: unifiedReferralLeaderAbi,
        functionName: 'getUserReferralRewards' as const,
        args: [address, 0n, 60n] as const,
        chainId: bsc.id,
      },
      {
        address: UNIFIED_REFERRAL_ADDRESS,
        abi: unifiedReferralLeaderAbi,
        functionName: 'getUserReferralLinks' as const,
        args: [address, 0n, 60n] as const,
        chainId: bsc.id,
      },
    ];

    const tokenCalls = LEADER_TOKENS.flatMap((t) => [
      {
        address: UNIFIED_REFERRAL_ADDRESS,
        abi: unifiedReferralLeaderAbi,
        functionName: 'getPendingReward' as const,
        args: [address, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: UNIFIED_REFERRAL_ADDRESS,
        abi: unifiedReferralLeaderAbi,
        functionName: 'getRewardsByLevel' as const,
        args: [address, t.address] as const,
        chainId: bsc.id,
      },
      {
        address: UNIFIED_REFERRAL_ADDRESS,
        abi: unifiedReferralLeaderAbi,
        functionName: 'rewardsBySource' as const,
        args: [address, t.address, SOURCE_AGENT_COMMISSION] as const,
        chainId: bsc.id,
      },
      {
        address: UNIFIED_REFERRAL_ADDRESS,
        abi: unifiedReferralLeaderAbi,
        functionName: 'rewardsBySource' as const,
        args: [address, t.address, SOURCE_AGENT_SALARY_COMMISSION] as const,
        chainId: bsc.id,
      },
      {
        address: PRIZE_POOL_ADDRESS,
        abi: prizePoolScoreAbi,
        functionName: 'leaderInfo' as const,
        args: [address, t.address] as const,
        chainId: bsc.id,
      },
    ]);

    return [...baseCalls, ...tokenCalls];
  }, [address]);

  const { data, isLoading, refetch } = useReadContracts({
    contracts: contracts as any,
    query: {
      enabled: Boolean(address),
      refetchInterval: 20_000,
    },
  });

  const networkStats = useMemo(() => {
    const raw = data?.[0]?.result as
      | readonly [bigint, bigint, bigint, bigint]
      | undefined;
    return {
      l1Count: raw ? Number(raw[0]) : 0,
      l2Count: raw ? Number(raw[1]) : 0,
      l3Count: raw ? Number(raw[2]) : 0,
      totalMembers: raw ? Number(raw[3]) : 0,
    };
  }, [data]);

  const metricsByToken = useMemo(() => {
    const result = {} as Record<LeaderTokenKey, LeaderTokenMetrics>;

    LEADER_TOKENS.forEach((t, idx) => {
      const offset = 3 + idx * 5;
      const pendingRaw = (data?.[offset]?.result as bigint | undefined) ?? 0n;
      const levelRes = data?.[offset + 1]?.result as
        | readonly [bigint, bigint, bigint, bigint]
        | undefined;
      const agentOpsRaw =
        (data?.[offset + 2]?.result as bigint | undefined) ?? 0n;
      const agentSalaryRaw =
        (data?.[offset + 3]?.result as bigint | undefined) ?? 0n;
      const leaderInfoRes = data?.[offset + 4]?.result as
        | readonly [bigint, bigint, bigint]
        | undefined;
      const scoreRaw = leaderInfoRes?.[0] ?? 0n;

      result[t.key] = {
        config: t,
        pendingRaw,
        pendingFormatted: Number(formatUnits(pendingRaw, t.decimals)),
        l1EarnedFormatted: levelRes
          ? Number(formatUnits(levelRes[0], t.decimals))
          : 0,
        l2EarnedFormatted: levelRes
          ? Number(formatUnits(levelRes[1], t.decimals))
          : 0,
        l3EarnedFormatted: levelRes
          ? Number(formatUnits(levelRes[2], t.decimals))
          : 0,
        totalEarnedFormatted: levelRes
          ? Number(formatUnits(levelRes[3], t.decimals))
          : 0,
        agentOpsCommissionFormatted: Number(
          formatUnits(agentOpsRaw, t.decimals)
        ),
        agentSalaryCommissionFormatted: Number(
          formatUnits(agentSalaryRaw, t.decimals)
        ),
        volumeScoreFormatted: Number(formatUnits(scoreRaw, t.decimals)),
      };
    });

    return result;
  }, [data]);

  const rewardHistory: LeaderRewardHistoryRow[] = useMemo(() => {
    const rawList =
      (data?.[1]?.result as
        | readonly {
            token: `0x${string}`;
            amount: bigint;
            source: `0x${string}`;
            level: number;
            timestamp: bigint;
          }[]
        | undefined) ?? [];

    return rawList.map((item) => {
      const tokenCfg =
        LEADER_TOKENS.find(
          (t) => t.address.toLowerCase() === item.token.toLowerCase()
        ) || LEADER_TOKENS[0];

      const srcLower = item.source.toLowerCase();
      let sourceType: LeaderRewardHistoryRow['sourceType'] = 'OTHER';
      let sourceLabel = 'Rede Geral';

      if (srcLower === SOURCE_AGENT_COMMISSION.toLowerCase()) {
        sourceType = 'AGENT_COMMISSION';
        sourceLabel = '1% Operação Agente (Cash-In/Out)';
      } else if (srcLower === SOURCE_AGENT_SALARY_COMMISSION.toLowerCase()) {
        sourceType = 'AGENT_SALARY_COMMISSION';
        sourceLabel = '30% Taxa Saque Salário/Comissão';
      }

      return {
        tokenKey: tokenCfg.key,
        symbol: tokenCfg.symbol,
        amountFormatted: Number(formatUnits(item.amount, tokenCfg.decimals)),
        sourceLabel,
        sourceType,
        level: Number(item.level),
        timestamp: Number(item.timestamp),
      };
    });
  }, [data]);

  const networkMembers: LeaderMemberRow[] = useMemo(() => {
    const rawLinks =
      (data?.[2]?.result as
        | readonly {
            invitee: `0x${string}`;
            level: number;
            timestamp: bigint;
          }[]
        | undefined) ?? [];

    return rawLinks.map((l) => ({
      invitee: l.invitee,
      level: Number(l.level),
      timestamp: Number(l.timestamp),
    }));
  }, [data]);

  const claimLeaderReward = useCallback(
    async (tokenKey: LeaderTokenKey) => {
      const cfg = LEADER_TOKENS.find((t) => t.key === tokenKey);
      if (!cfg || !address) return;

      setTxError(null);
      setLastTxHash(null);
      setClaimingToken(tokenKey);

      try {
        const hash = await writeContractAsync({
          address: UNIFIED_REFERRAL_ADDRESS,
          abi: unifiedReferralLeaderAbi,
          functionName: 'claim',
          args: [cfg.address],
          chainId: bsc.id,
        });

        if (publicClient) {
          await publicClient.waitForTransactionReceipt({ hash });
        }

        setLastTxHash(hash);
        await refetch();
      } catch (err: any) {
        setTxError(
          err?.shortMessage ||
            err?.message ||
            'Falha ao processar o saque de comissão no UnifiedReferralV2.'
        );
      } finally {
        setClaimingToken(null);
      }
    },
    [address, writeContractAsync, publicClient, refetch]
  );

  return {
    address,
    isConnected,
    isLoading,
    networkStats,
    metricsByToken,
    rewardHistory,
    networkMembers,
    claimingToken,
    txError,
    lastTxHash,
    claimLeaderReward,
    refetch,
  };
}