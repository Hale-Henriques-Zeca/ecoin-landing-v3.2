'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { HelpCircle, ArrowLeft, Lock, Coins } from 'lucide-react';
import { parseUnits, formatUnits, erc20Abi } from 'viem';
import {
  useAccount,
  usePublicClient,
  useReadContracts,
  useWriteContract,
  useWaitForTransactionReceipt,
} from 'wagmi';

import { CONTRACTS } from '@/lib/contracts/contracts';
import { eCoinMiningStakingAbi } from '@/lib/abis/eCoinMining/eCoinMiningStakingAbi';
import { useMiningStakingeCoin } from '@/hooks/eCoinMining/useMiningStakingeCoin';
import { useTransactionStateeCoin } from '@/hooks/eCoinMining/useTransactionStateeCoin';
import TxButton from '@/components/TxButton';
import PPPInfoModal from '../../components/eCoin/PPPInfoModal';
import CSInfoModal from '../../components/eCoin/CSInfoModal';

const TOKEN_DECIMALS = 18;
const PERCENT_PRESETS = [25, 50, 75, 100] as const;

const ECOIN_GAS_SALE_ABI = [
  {
    name: 'ecoinEnabled',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'bool' }],
  },
  {
    name: 'buyECoin',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ name: 'ecoinAmount', type: 'uint256' }],
    outputs: [],
  },
] as const;

function sanitizeDecimalInput(raw: string, maxDecimals = TOKEN_DECIMALS): string {
  let cleaned = raw.replace(/\s+/g, '');

  if (cleaned.includes(',') && cleaned.includes('.')) {
    const lastComma = cleaned.lastIndexOf(',');
    const lastDot = cleaned.lastIndexOf('.');
    if (lastDot > lastComma) {
      cleaned = cleaned.replace(/,/g, '');
    } else {
      cleaned = cleaned.replace(/\./g, '').replace(',', '.');
    }
  } else {
    cleaned = cleaned.replace(/,/g, '.');
  }

  cleaned = cleaned.replace(/[^0-9.]/g, '');
  if (!cleaned) return '';

  if (cleaned.startsWith('.')) {
    cleaned = `0${cleaned}`;
  }

  const parts = cleaned.split('.');
  const integerPart = parts[0].replace(/^0+(?=\d)/, '');

  if (parts.length === 1) {
    return integerPart;
  }

  const decimalPart = parts.slice(1).join('').slice(0, maxDecimals);
  return `${integerPart || '0'}.${decimalPart}`;
}

function getNormalizedNumericAmount(value: string): string {
  if (!value) return '';
  const sanitized = sanitizeDecimalInput(value, TOKEN_DECIMALS);
  if (!sanitized || sanitized === '.' || sanitized === '0.') return '';
  return sanitized.endsWith('.') ? sanitized.slice(0, -1) : sanitized;
}

function safeParseUnits(value: string, decimals = TOKEN_DECIMALS): bigint | null {
  const normalized = getNormalizedNumericAmount(value);
  if (!normalized) return null;
  try {
    return parseUnits(normalized, decimals);
  } catch {
    return null;
  }
}

function formatExactUnits(balanceWei: bigint, decimals = TOKEN_DECIMALS): string {
  const formatted = formatUnits(balanceWei, decimals);
  return formatted.includes('.') ? formatted.replace(/\.?0+$/, '') : formatted;
}

function calculatePercentageAmount(
  balanceWei: bigint,
  decimals: number,
  percent: number
): string {
  if (balanceWei <= 0n) return '0';
  const rawWei =
    percent === 100 ? balanceWei : (balanceWei * BigInt(percent)) / 100n;
  const formatted = formatExactUnits(rawWei, decimals);
  if (percent === 100) {
    return formatted;
  }
  const [intPart, decPart = ''] = formatted.split('.');
  const trimmed6 = decPart.slice(0, 6).replace(/0+$/, '');
  if (intPart === '0' && !trimmed6 && decPart) {
    return formatted;
  }
  return trimmed6 ? `${intPart}.${trimmed6}` : intPart;
}

function formatTruncatedBalance(
  balanceWei: bigint,
  decimals = TOKEN_DECIMALS,
  maxDisplayDecimals = 4
): string {
  const formatted = formatUnits(balanceWei, decimals);
  const [intPartRaw, decPartRaw = ''] = formatted.split('.');
  const intPart = intPartRaw.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const decPart = decPartRaw.slice(0, maxDisplayDecimals).replace(/0+$/, '');
  return decPart ? `${intPart}.${decPart}` : intPart;
}

function truncateNumberForInput(value: number, maxDecimals = 6): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  const factor = 10 ** maxDecimals;
  const truncated = Math.floor(value * factor) / factor;
  return String(truncated);
}

function formatFallbackDisplay(value: number, maxDisplayDecimals = 4): string {
  if (!Number.isFinite(value) || value <= 0) return '0';
  const factor = 10 ** maxDisplayDecimals;
  const truncated = Math.floor(value * factor) / factor;
  return truncated.toLocaleString('en-US', {
    maximumFractionDigits: maxDisplayDecimals,
  });
}

function useSafeNumberInput(initial = '') {
  const [value, setValue] = useState(initial);

  const onChange = (input: string) => {
    setValue(sanitizeDecimalInput(input, TOKEN_DECIMALS));
  };

  const onBlur = () => {
    const normalized = getNormalizedNumericAmount(value);
    if (value && normalized !== value) {
      setValue(normalized);
    }
  };

  const normalizedValue = getNormalizedNumericAmount(value);
  const isValid =
    normalizedValue !== '' &&
    !Number.isNaN(Number(normalizedValue)) &&
    Number(normalizedValue) > 0;

  return { value, normalizedValue, setValue, onChange, onBlur, isValid };
}

interface CryptoProps {
  market: string;
}

export default function Crypto({ market }: CryptoProps) {
  const router = useRouter();
  const { address } = useAccount();
  const publicClient = usePublicClient({ chainId: 56 });

  // Hooks exclusivos do ecossistema eCoin
  const mining = useMiningStakingeCoin();
  const txState = useTransactionStateeCoin();

  // Modais de Ajuda (eCoin)
  const [showPPPInfo, setShowPPPInfo] = useState(false);
  const [showCSInfo, setShowCSInfo] = useState(false);

  // Estado independente para o botão de Stake (não bloqueia a Seção 2)
  const [stakeTxStatus, setStakeTxStatus] = useState<
    'idle' | 'wallet' | 'confirming' | 'success' | 'error'
  >('idle');
  const [justStaked, setJustStaked] = useState(false);
  const [selectedStakePercent, setSelectedStakePercent] = useState<number | null>(null);
  const [selectedCsPercent, setSelectedCsPercent] = useState<number | null>(null);
  const stakeHandledRef = useRef(false);
  const gasHandledRef = useRef(false);

  // Inputs Controlados (exclusivamente em eCoin)
  const stakeInput = useSafeNumberInput('10000');
  const csInput = useSafeNumberInput('100');

  const contractsRecord = CONTRACTS as Record<string, `0x${string}` | undefined>;
  const ECOIN_TOKEN_ADDRESS = (
    contractsRecord.ECOIN ??
    contractsRecord.eCoin ??
    '0xDf69235019cc416dd5Be75dfc0eDc922aB4b5964'
  ) as `0x${string}`;

  const ECOIN_GAS_SALE_ADDRESS = (
    contractsRecord.eCoin_EcGas_Sale_eCoin ??
    contractsRecord.ECGAS_SALE_ECOIN ??
    contractsRecord.eCoin_Gas_Sale_eCoin ??
    '0x93E5e623601303346A7790062473946Daf6F6D0b'
  ) as `0x${string}`;

  // Leituras On-Chain do EcGasSaleECoin, ECoinMiningStakingECoin e Saldo/Allowance de eCoin
  const { data: reads, refetch } = useReadContracts({
    contracts: [
      {
        address: ECOIN_GAS_SALE_ADDRESS,
        abi: ECOIN_GAS_SALE_ABI,
        functionName: 'ecoinEnabled',
        chainId: 56,
      },
      ...(address
        ? [
            {
              address: CONTRACTS.eCoin_Mining_Staking_eCoin,
              abi: eCoinMiningStakingAbi,
              functionName: 'users',
              args: [address],
              chainId: 56,
            } as const,
            {
              address: ECOIN_TOKEN_ADDRESS,
              abi: erc20Abi,
              functionName: 'balanceOf',
              args: [address],
              chainId: 56,
            } as const,
            {
              address: ECOIN_TOKEN_ADDRESS,
              abi: erc20Abi,
              functionName: 'allowance',
              args: [address, ECOIN_GAS_SALE_ADDRESS],
              chainId: 56,
            } as const,
          ]
        : []),
    ],
    query: {
      refetchInterval: 10_000,
    },
  });

  const ecoinSaleEnabled =
    reads?.[0]?.status === 'success' ? Boolean(reads[0].result) : true;

  const rawUserInfo =
    address && reads?.[1]?.status === 'success'
      ? (reads[1].result as readonly [bigint, bigint, bigint])
      : undefined;

  const onChainUserStakeWei = rawUserInfo ? (rawUserInfo[0] ?? 0n) : null;
  const displayUserStake =
    onChainUserStakeWei !== null
      ? formatTruncatedBalance(onChainUserStakeWei, TOKEN_DECIMALS, 4)
      : formatFallbackDisplay(Number(mining.userStake ?? 0), 4);

  const hasOnChainEcoinBalance = Boolean(
    address && reads?.[2]?.status === 'success'
  );
  const onChainWalletBalanceWei = hasOnChainEcoinBalance
    ? ((reads?.[2]?.result as bigint) ?? 0n)
    : 0n;

  const fallbackWalletBal = Number(mining.walletBalance ?? 0);
  const displayWalletBalance = hasOnChainEcoinBalance
    ? formatTruncatedBalance(onChainWalletBalanceWei, TOKEN_DECIMALS, 4)
    : formatFallbackDisplay(fallbackWalletBal, 4);

  const currentAllowance =
    address && reads?.[3]?.status === 'success'
      ? ((reads[3].result as bigint) ?? 0n)
      : 0n;

  const isStakeActive = Boolean(
    mining.stakeActive ||
      (onChainUserStakeWei !== null
        ? onChainUserStakeWei > 0n
        : Number(mining.userStake ?? 0) > 0) ||
      justStaked
  );
  const isCanActivate = ecoinSaleEnabled && isStakeActive;

  // Escrita On-Chain para Aprovação e Compra de CS em eCoin
  const {
    writeContractAsync,
    data: gasTxHash,
    isPending: isGasWritePending,
  } = useWriteContract();

  const {
    isLoading: isGasConfirming,
    isSuccess: isGasConfirmed,
  } = useWaitForTransactionReceipt({
    hash: gasTxHash,
  });

  // Sincronização independente do Staking (Seção 1)
  useEffect(() => {
    if (mining.stakePending) {
      stakeHandledRef.current = false;
      setStakeTxStatus('confirming');
    }
  }, [mining.stakePending]);

  useEffect(() => {
    if (mining.stakeConfirmed && !stakeHandledRef.current) {
      stakeHandledRef.current = true;
      setJustStaked(true);
      setStakeTxStatus('success');
      refetch();
      (mining as { refetch?: () => void }).refetch?.();

      const timer = setTimeout(() => {
        setStakeTxStatus('idle');
      }, 900);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mining.stakeConfirmed, refetch]);

  // Sincronização exclusiva do ecGas (Seção 2) com reset imediato
  useEffect(() => {
    if (isGasWritePending || isGasConfirming) {
      gasHandledRef.current = false;
      txState.setState('confirming');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGasWritePending, isGasConfirming]);

  useEffect(() => {
    if (isGasConfirmed && !gasHandledRef.current) {
      gasHandledRef.current = true;
      txState.setState('success');
      refetch();

      const timer = setTimeout(() => {
        txState.setState('idle');
      }, 900);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isGasConfirmed]);

  // Handlers de input e percentuais (Seção 1 — Staking em eCoin)
  const handleStakeInputChange = (raw: string) => {
    setSelectedStakePercent(null);
    stakeInput.onChange(raw);
  };

  const setStakePercentage = (pct: number) => {
    setSelectedStakePercent(pct);
    if (hasOnChainEcoinBalance) {
      stakeInput.setValue(
        calculatePercentageAmount(onChainWalletBalanceWei, TOKEN_DECIMALS, pct)
      );
      return;
    }
    const val = (fallbackWalletBal * pct) / 100;
    stakeInput.setValue(truncateNumberForInput(val, 6));
  };

  const stakeAmountWei =
    selectedStakePercent === 100 && hasOnChainEcoinBalance
      ? onChainWalletBalanceWei
      : safeParseUnits(stakeInput.normalizedValue, TOKEN_DECIMALS);

  const isStakeAmountValid = stakeAmountWei !== null && stakeAmountWei > 0n;
  const isStakeInsufficient = Boolean(
    hasOnChainEcoinBalance &&
      stakeAmountWei !== null &&
      stakeAmountWei > onChainWalletBalanceWei
  );

  // Handlers de input e percentuais (Seção 2 — Compra de Bot Gas / CS em eCoin)
  const handleCsInputChange = (raw: string) => {
    setSelectedCsPercent(null);
    csInput.onChange(raw);
  };

  const setCsPercentage = (pct: number) => {
    if (!isCanActivate) return;
    setSelectedCsPercent(pct);
    if (hasOnChainEcoinBalance) {
      csInput.setValue(
        calculatePercentageAmount(onChainWalletBalanceWei, TOKEN_DECIMALS, pct)
      );
      return;
    }
    const val = (fallbackWalletBal * pct) / 100;
    csInput.setValue(truncateNumberForInput(val, 6));
  };

  const csAmountWei =
    selectedCsPercent === 100 && hasOnChainEcoinBalance
      ? onChainWalletBalanceWei
      : safeParseUnits(csInput.normalizedValue, TOKEN_DECIMALS);

  const isCsAmountValid = csAmountWei !== null && csAmountWei > 0n;
  const isCsInsufficient = Boolean(
    hasOnChainEcoinBalance &&
      csAmountWei !== null &&
      csAmountWei > onChainWalletBalanceWei
  );

  const handleRetainStake = async () => {
    const normalized = getNormalizedNumericAmount(stakeInput.value);
    if (!normalized) {
      alert('Insira um valor válido de eCoin para retenção.');
      return;
    }

    const amountWei =
      selectedStakePercent === 100 && hasOnChainEcoinBalance
        ? onChainWalletBalanceWei
        : safeParseUnits(normalized, TOKEN_DECIMALS);

    if (amountWei === null || amountWei <= 0n) {
      alert('Insira um valor válido de eCoin para retenção.');
      return;
    }

    if (hasOnChainEcoinBalance && amountWei > onChainWalletBalanceWei) {
      alert('Saldo insuficiente de eCoin na carteira.');
      return;
    }

    const exactStakeValue =
      selectedStakePercent === 100 && hasOnChainEcoinBalance
        ? formatExactUnits(onChainWalletBalanceWei, TOKEN_DECIMALS)
        : normalized;

    if (selectedStakePercent !== 100 && normalized !== stakeInput.value) {
      stakeInput.setValue(normalized);
    }

    try {
      stakeHandledRef.current = false;
      setStakeTxStatus('wallet');
      await mining.stake(exactStakeValue);
      setJustStaked(true);
      setStakeTxStatus('success');
      refetch();
      setTimeout(() => setStakeTxStatus('idle'), 900);
    } catch (err) {
      console.error('Erro na retenção de eCoin:', err);
      setStakeTxStatus('error');
      setTimeout(() => setStakeTxStatus('idle'), 1500);
    }
  };

  // Aquisição de CS exclusivamente em eCoin e Ativação do Bot
  const handleAcquireCSAndActivate = async () => {
    if (!isStakeActive) {
      alert('Retenção de Ações inativa. Realize a alocação de eCoin (BTM) primeiro.');
      return;
    }

    const normalized = getNormalizedNumericAmount(csInput.value);
    if (!normalized) {
      alert('Insira um valor válido de ecGas em eCoin.');
      return;
    }

    const parsed =
      selectedCsPercent === 100 && hasOnChainEcoinBalance
        ? onChainWalletBalanceWei
        : safeParseUnits(normalized, TOKEN_DECIMALS);

    if (parsed === null || parsed <= 0n) {
      alert('Insira um valor válido de ecGas em eCoin.');
      return;
    }

    if (hasOnChainEcoinBalance && parsed > onChainWalletBalanceWei) {
      alert('Saldo insuficiente de eCoin na carteira.');
      return;
    }

    if (selectedCsPercent !== 100 && normalized !== csInput.value) {
      csInput.setValue(normalized);
    }

    try {
      gasHandledRef.current = false;
      txState.setState('wallet');

      // Aprova o EcGasSaleECoin se a allowance atual for insuficiente e aguarda confirmação on-chain
      if (currentAllowance < parsed) {
        const approveHash = await writeContractAsync({
          address: ECOIN_TOKEN_ADDRESS,
          abi: erc20Abi,
          functionName: 'approve',
          args: [ECOIN_GAS_SALE_ADDRESS, parsed],
          chainId: 56,
        });

        if (publicClient) {
          txState.setState('confirming');
          await publicClient.waitForTransactionReceipt({ hash: approveHash });
          await refetch();
          txState.setState('wallet');
        }
      }

      // Compra o Selo de Capacidade (CS) em eCoin
      await writeContractAsync({
        address: ECOIN_GAS_SALE_ADDRESS,
        abi: ECOIN_GAS_SALE_ABI,
        functionName: 'buyECoin',
        args: [parsed],
        chainId: 56,
      });

      txState.setState('idle');
      router.push('/eCoinShareHolder/ecnTradingDEXBot/runningBot');
    } catch (err) {
      console.error('Erro na aquisição do ecGas em eCoin / Ativação do Bot:', err);
      txState.setState('error');
      setTimeout(() => txState.setState('idle'), 1500);
    }
  };

  const csCalcWei = csAmountWei ?? 0n;
  const maxCapacity = formatTruncatedBalance((csCalcWei * 13n) / 10n, TOKEN_DECIMALS, 10);
  const profitCap = formatTruncatedBalance((csCalcWei * 3n) / 10n, TOKEN_DECIMALS, 10);
  const csDisplayVal = formatTruncatedBalance(csCalcWei, TOKEN_DECIMALS, 10);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-white pb-24 px-4 pt-4">
      <button
        onClick={() => router.back()}
        className="flex items-center gap-1 text-xs text-gray-400 mb-4 hover:text-white cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Voltar
      </button>

      <div className="flex items-center justify-between mb-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-[#D4AF37] block">
            eCoin Exclusive DEX Engine
          </span>
          <h1 className="text-lg font-bold text-[#D4AF37] uppercase tracking-wide">
            <span translate="no" data-no-translate="true" className="notranslate">
              {market ? market.replace('-', ' / ').toUpperCase() : 'ECOIN'}
            </span>{' '}
            Bot
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
              isStakeActive
                ? 'bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/30'
                : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
            }`}
          >
            {isStakeActive ? '● STAKE ECOIN ATIVO' : '○ REQUER STAKE'}
          </span>
        </div>
      </div>

      {/* SEÇÃO 1: ALOCAR MARGEM DE LUCROS (STAKING EXCLUSIVO DE ECOIN) */}
      <div className="bg-[#12181F] border border-[#D4AF37]/25 rounded-2xl p-4 mb-5 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-white">
              1. Alocar Bot Trading Margin{' '}
              <span translate="no" data-no-translate="true" className="notranslate">
                (BTM)
              </span>
            </span>
            <button
              onClick={() => setShowPPPInfo(true)}
              className="text-[#D4AF37] hover:text-yellow-300 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center text-[11px] text-gray-400 mb-1">
          <span>
            <span translate="no" data-no-translate="true" className="notranslate">
              eCoin
            </span>{' '}
            Disponível em Carteira:
          </span>
          <span
            translate="no"
            data-no-translate="true"
            className="notranslate text-[#D4AF37] font-bold font-mono"
          >
            {displayWalletBalance} eCoin
          </span>
        </div>

        <div
          translate="no"
          data-no-translate="true"
          className="notranslate relative mb-2"
        >
          <input
            inputMode="decimal"
            type="text"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            translate="no"
            data-no-translate="true"
            value={stakeInput.value}
            onChange={(e) => handleStakeInputChange(e.target.value)}
            onBlur={stakeInput.onBlur}
            placeholder="0.00"
            className={`notranslate w-full bg-[#0B0E14] border rounded-xl pl-3 pr-16 py-2.5 text-sm font-mono font-bold text-[#D4AF37] focus:outline-none ${
              isStakeInsufficient
                ? 'border-red-500/70 focus:border-red-500'
                : 'border-gray-700 focus:border-[#D4AF37]'
            }`}
          />
          <span
            translate="no"
            data-no-translate="true"
            className="notranslate absolute right-3 top-3 text-xs font-bold text-[#D4AF37]"
          >
            eCoin
          </span>
        </div>

        {isStakeInsufficient && (
          <p className="text-[11px] text-red-400 mb-2">
            Saldo insuficiente de{' '}
            <span translate="no" data-no-translate="true" className="notranslate">
              eCoin
            </span>{' '}
            na carteira.
          </p>
        )}

        <div
          translate="no"
          data-no-translate="true"
          className="notranslate flex justify-between gap-2 mb-4"
        >
          {PERCENT_PRESETS.map((pct) => {
            const isSelected = selectedStakePercent === pct;
            return (
              <button
                key={pct}
                type="button"
                onClick={() => setStakePercentage(pct)}
                className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition cursor-pointer ${
                  isSelected
                    ? 'bg-[#D4AF37] text-black font-bold'
                    : 'bg-gray-800 text-gray-300 hover:bg-[#D4AF37]/20 hover:text-[#D4AF37]'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>

        <div className="bg-[#0B0E14] p-3 rounded-xl flex justify-between items-center text-xs mb-3 border border-white/5">
          <div>
            <span className="text-gray-400 block">
              Sua Retenção Ativa (
              <span translate="no" data-no-translate="true" className="notranslate">
                eCoin
              </span>{' '}
              Pool)
            </span>
            <span
              translate="no"
              data-no-translate="true"
              className="notranslate text-[#D4AF37] font-bold font-mono text-sm"
            >
              {displayUserStake} eCoin
            </span>
          </div>
          <div className="text-right">
            <span className="text-gray-400 block">Status On-Chain</span>
            <span className={isStakeActive ? 'text-emerald-400 font-bold' : 'text-amber-500 font-bold'}>
              {isStakeActive ? 'Habilitado' : 'Ação Necessária'}
            </span>
          </div>
        </div>

        <button
          onClick={handleRetainStake}
          disabled={
            stakeTxStatus === 'wallet' ||
            stakeTxStatus === 'confirming' ||
            !isStakeAmountValid ||
            isStakeInsufficient
          }
          className="w-full py-2.5 bg-[#D4AF37]/15 hover:bg-[#D4AF37]/25 text-[#D4AF37] border border-[#D4AF37]/40 font-bold rounded-xl text-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {stakeTxStatus === 'wallet'
            ? 'Assinando na Carteira...'
            : stakeTxStatus === 'confirming'
            ? 'Confirmando Stake...'
            : stakeTxStatus === 'success'
            ? '✓ Stake Confirmado!'
            : 'Confirmar Retenção de eCoin (Stake)'}
        </button>
      </div>

      {/* SEÇÃO 2: BUY PROFIT CAPACITY (CS — EXCLUSIVO ECOIN) */}
      <div className="bg-[#12181F] border border-[#D4AF37]/25 rounded-2xl p-4 mb-6 shadow-lg">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-bold text-white">
              2. Buy Bot Gas{' '}
              <span translate="no" data-no-translate="true" className="notranslate">
                (ecGas)
              </span>
            </span>
            <button
              onClick={() => setShowCSInfo(true)}
              className="text-[#D4AF37] hover:text-yellow-300 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>

          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37]">
            <Coins size={12} /> Exclusivo{' '}
            <span translate="no" data-no-translate="true" className="notranslate">
              eCoin
            </span>
          </span>
        </div>

        {!isStakeActive && (
          <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center gap-2 text-amber-400 text-xs">
            <Lock size={16} className="shrink-0" />
            <span>
              Efetue o stake de{' '}
              <span translate="no" data-no-translate="true" className="notranslate">
                eCoin
              </span>{' '}
              na Seção 1 para habilitar a emissão do Bot Gas{' '}
              <span translate="no" data-no-translate="true" className="notranslate">
                (ecGas)
              </span>
              .
            </span>
          </div>
        )}

        <div className="flex justify-between items-center text-[11px] text-gray-400 mb-1">
          <span>
            Valor do Bot Gas{' '}
            <span translate="no" data-no-translate="true" className="notranslate">
              (ecGas)
            </span>
          </span>
          <span>
            Disponível:{' '}
            <span
              translate="no"
              data-no-translate="true"
              className="notranslate text-[#D4AF37] font-bold font-mono"
            >
              {displayWalletBalance} eCoin
            </span>
          </span>
        </div>

        <div
          translate="no"
          data-no-translate="true"
          className="notranslate relative mb-2"
        >
          <input
            inputMode="decimal"
            type="text"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            translate="no"
            data-no-translate="true"
            value={csInput.value}
            onChange={(e) => handleCsInputChange(e.target.value)}
            onBlur={csInput.onBlur}
            disabled={!isCanActivate}
            placeholder="0.00"
            className={`notranslate w-full bg-[#0B0E14] border rounded-xl pl-3 pr-16 py-2.5 text-sm font-mono font-bold text-[#D4AF37] focus:outline-none disabled:opacity-40 ${
              isCsInsufficient
                ? 'border-red-500/70 focus:border-red-500'
                : 'border-gray-700 focus:border-[#D4AF37]'
            }`}
          />
          <span
            translate="no"
            data-no-translate="true"
            className="notranslate absolute right-3 top-3 text-xs font-bold text-[#D4AF37]"
          >
            eCoin
          </span>
        </div>

        {isCsInsufficient && (
          <p className="text-[11px] text-red-400 mb-2">
            Saldo insuficiente de{' '}
            <span translate="no" data-no-translate="true" className="notranslate">
              eCoin
            </span>{' '}
            na carteira.
          </p>
        )}

        <div
          translate="no"
          data-no-translate="true"
          className="notranslate flex justify-between gap-2 mb-4"
        >
          {PERCENT_PRESETS.map((pct) => {
            const isSelected = selectedCsPercent === pct;
            return (
              <button
                key={pct}
                type="button"
                disabled={!isCanActivate}
                onClick={() => setCsPercentage(pct)}
                className={`flex-1 py-1.5 text-xs font-mono rounded-lg transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                  isSelected
                    ? 'bg-[#D4AF37] text-black font-bold'
                    : 'bg-gray-800 text-gray-300 hover:bg-[#D4AF37]/20 hover:text-[#D4AF37]'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>

        <div className="text-xs text-gray-400 space-y-1 mb-4 bg-[#0B0E14] p-3 rounded-xl border border-white/5">
          <div className="flex justify-between gap-2">
            <span>Capacidade Máxima de Retorno (130%):</span>
            <span
              translate="no"
              data-no-translate="true"
              className="notranslate text-[#D4AF37] font-bold font-mono shrink-0"
            >
              {maxCapacity} eCoin
            </span>
          </div>
          <p className="text-[10px] text-gray-500 mt-1">
            <span translate="no" data-no-translate="true" className="notranslate font-mono">
              {csDisplayVal} eCoin
            </span>{' '}
            de{' '}
            <span translate="no" data-no-translate="true" className="notranslate">
              CS
            </span>{' '}
            libera até{' '}
            <span translate="no" data-no-translate="true" className="notranslate font-mono">
              +{profitCap} eCoin
            </span>{' '}
            de lucro realizado via bot.
          </p>
        </div>

        <TxButton
          state={txState.state}
          disabled={!isCanActivate || !isCsAmountValid || isCsInsufficient}
          idleText={
            !isStakeActive
              ? 'Stake Prévio Necessário'
              : 'Comprar ecGas & Activar Bot com eCoin'
          }
          className="w-full py-3 bg-gradient-to-r from-[#D4AF37] to-amber-500 text-black font-extrabold rounded-xl hover:brightness-110 shadow-lg shadow-[#D4AF37]/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={handleAcquireCSAndActivate}
        />
      </div>

      <PPPInfoModal isOpen={showPPPInfo} onClose={() => setShowPPPInfo(false)} />
      <CSInfoModal isOpen={showCSInfo} onClose={() => setShowCSInfo(false)} />
    </div>
  );
}