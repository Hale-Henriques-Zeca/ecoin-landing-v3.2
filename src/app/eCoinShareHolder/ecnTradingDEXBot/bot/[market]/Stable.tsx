'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { HelpCircle, ArrowLeft, Lock } from 'lucide-react';
import { parseUnits, formatUnits } from 'viem';
import { useAccount, useReadContract } from 'wagmi';

import { CONTRACTS } from '@/lib/contracts/contracts';
import { eDollarEcGasSaleAbi } from '@/lib/abis/eDollarMining/eDollarEcGasSaleAbi';
import { useEcGas } from '@/hooks/eDollarMining/useEcGas';
import { useMiningStakingeDollar } from '@/hooks/eDollarMining/useMiningStakingeDollar';
import { useTransactionStateeDollar } from '@/hooks/eDollarMining/useTransactionStateeDollar';
import TxButton from '@/components/TxButton';
import PPPInfoModal from '../../components/eDollar/PPPInfoModal';
import CSInfoModal from '../../components/eDollar/CSInfoModal';

const TOKEN_DECIMALS = 18;

const ERC20_BALANCE_ABI = [
  {
    name: 'balanceOf',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ name: 'account', type: 'address' }],
    outputs: [{ type: 'uint256' }],
  },
] as const;

const BSC_USDT_FALLBACK = '0x55d398326f99059fF775485246999027B3197955' as const;
const BSC_ECOIN_FALLBACK = '0xDf69235019cc416dd5Be75dfc0eDc922aB4b5964' as const;
const PERCENT_PRESETS = [25, 50, 75, 100] as const;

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

interface StableProps {
  market: string;
}

export default function Stable({ market }: StableProps) {
  const router = useRouter();
  const { address } = useAccount();

  // Hooks dedicados à eDollar & USDT
  const gas = useEcGas(address);
  const mining = useMiningStakingeDollar();
  const txState = useTransactionStateeDollar();

  // Modais de Ajuda (eDollar)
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

  // Seleção automática inicial com base no slug do mercado
  const normalizedMarket = market.toLowerCase();
  const initialToken: 'USDT' | 'EUSD' =
    normalizedMarket.includes('edollar') || normalizedMarket.includes('eusd')
      ? 'EUSD'
      : 'USDT';

  const [csToken, setCsToken] = useState<'USDT' | 'EUSD'>(initialToken);

  // Inputs Controlados
  const stakeInput = useSafeNumberInput('10000');
  const csInput = useSafeNumberInput('100');

  // Endereços dos Tokens eCoin, USDT e EUSD
  const registry = CONTRACTS as Record<string, `0x${string}` | undefined>;
  const ecoinAddress = registry.ECOIN ?? registry.eCoin ?? BSC_ECOIN_FALLBACK;
  const usdtAddress = registry.USDT ?? BSC_USDT_FALLBACK;
  const eusdAddress = registry.EUSD ?? registry.E_USD ?? registry.EDOLLAR;

  // Leitura On-Chain do Saldo em Carteira (eCoin, USDT e EUSD em bigint exato)
  const { data: rawEcoinBalance, refetch: refetchEcoin } = useReadContract({
    address: ecoinAddress,
    abi: ERC20_BALANCE_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: 56,
    query: {
      enabled: Boolean(address && ecoinAddress),
      refetchInterval: 10_000,
    },
  });

  const { data: rawUsdtBalance, refetch: refetchUsdt } = useReadContract({
    address: usdtAddress,
    abi: ERC20_BALANCE_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: 56,
    query: {
      enabled: Boolean(address && usdtAddress),
      refetchInterval: 10_000,
    },
  });

  const { data: rawEusdBalance, refetch: refetchEusd } = useReadContract({
    address: eusdAddress,
    abi: ERC20_BALANCE_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: 56,
    query: {
      enabled: Boolean(address && eusdAddress),
      refetchInterval: 10_000,
    },
  });

  // Leitura On-Chain do Contrato eDollarEcGasSale
  const { data: usdtEnabled } = useReadContract({
    address: CONTRACTS.ECGAS_SALE,
    abi: eDollarEcGasSaleAbi,
    functionName: 'usdtEnabled',
    chainId: 56,
  });

  const { data: eusdEnabled } = useReadContract({
    address: CONTRACTS.ECGAS_SALE,
    abi: eDollarEcGasSaleAbi,
    functionName: 'eusdEnabled',
    chainId: 56,
  });

  const isStakeActive = Boolean(
    mining.stakeActive || Number(mining.userStake) > 0 || justStaked
  );
  const isSystemActive = csToken === 'USDT' ? Boolean(usdtEnabled) : Boolean(eusdEnabled);
  const isCanActivate = isSystemActive && isStakeActive;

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
      refetchEcoin();
      (mining as { refetch?: () => void }).refetch?.();

      const timer = setTimeout(() => {
        setStakeTxStatus('idle');
      }, 900);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mining.stakeConfirmed, refetchEcoin]);

  // Sincronização exclusiva do ecGas (Seção 2) com reset imediato
  useEffect(() => {
    if (gas.gasPending) {
      gasHandledRef.current = false;
      txState.setState('confirming');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gas.gasPending]);

  useEffect(() => {
    if (gas.gasConfirmed && !gasHandledRef.current) {
      gasHandledRef.current = true;
      txState.setState('success');
      refetchUsdt();
      refetchEusd();

      const timer = setTimeout(() => {
        txState.setState('idle');
      }, 900);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gas.gasConfirmed]);

  // Saldos exatos em BigInt (Seção 1 — eCoin)
  const hasOnChainEcoin = Boolean(address && rawEcoinBalance !== undefined);
  const ecoinBalanceWei = rawEcoinBalance ?? 0n;
  const fallbackWalletBal = Number(mining.walletBalance ?? 0);
  const displayEcoinWalletBal = hasOnChainEcoin
    ? formatTruncatedBalance(ecoinBalanceWei, TOKEN_DECIMALS, 4)
    : formatFallbackDisplay(fallbackWalletBal, 4);

  const handleStakeInputChange = (raw: string) => {
    setSelectedStakePercent(null);
    stakeInput.onChange(raw);
  };

  const setStakePercentage = (pct: number) => {
    setSelectedStakePercent(pct);
    if (hasOnChainEcoin) {
      stakeInput.setValue(calculatePercentageAmount(ecoinBalanceWei, TOKEN_DECIMALS, pct));
      return;
    }
    const val = (fallbackWalletBal * pct) / 100;
    stakeInput.setValue(truncateNumberForInput(val, 6));
  };

  const stakeAmountWei =
    selectedStakePercent === 100 && hasOnChainEcoin
      ? ecoinBalanceWei
      : safeParseUnits(stakeInput.normalizedValue, TOKEN_DECIMALS);

  const isStakeAmountValid = stakeAmountWei !== null && stakeAmountWei > 0n;
  const isStakeInsufficient = Boolean(
    hasOnChainEcoin && stakeAmountWei !== null && stakeAmountWei > ecoinBalanceWei
  );

  // Saldos exatos em BigInt (Seção 2 — USDT / EUSD)
  const hasOnChainCsBalance = Boolean(
    address && (csToken === 'USDT' ? rawUsdtBalance !== undefined : rawEusdBalance !== undefined)
  );
  const activeCsBalanceWei =
    (csToken === 'USDT' ? rawUsdtBalance : rawEusdBalance) ?? 0n;
  const displayActiveCsWalletBal = formatTruncatedBalance(
    activeCsBalanceWei,
    TOKEN_DECIMALS,
    4
  );

  const handleSelectCsToken = (token: 'USDT' | 'EUSD') => {
    setCsToken(token);
    setSelectedCsPercent(null);
  };

  const handleCsInputChange = (raw: string) => {
    setSelectedCsPercent(null);
    csInput.onChange(raw);
  };

  const setCsPercentage = (pct: number) => {
    if (!isCanActivate) return;
    setSelectedCsPercent(pct);
    csInput.setValue(calculatePercentageAmount(activeCsBalanceWei, TOKEN_DECIMALS, pct));
  };

  const csAmountWei =
    selectedCsPercent === 100 && hasOnChainCsBalance
      ? activeCsBalanceWei
      : safeParseUnits(csInput.normalizedValue, TOKEN_DECIMALS);

  const isCsAmountValid = csAmountWei !== null && csAmountWei > 0n;
  const isCsInsufficient = Boolean(
    hasOnChainCsBalance && csAmountWei !== null && csAmountWei > activeCsBalanceWei
  );

  const handleRetainStake = async () => {
    const normalized = getNormalizedNumericAmount(stakeInput.value);
    if (!normalized) {
      alert('Insira um valor de retenção válido.');
      return;
    }

    const amountWei =
      selectedStakePercent === 100 && hasOnChainEcoin
        ? ecoinBalanceWei
        : safeParseUnits(normalized, TOKEN_DECIMALS);

    if (amountWei === null || amountWei <= 0n) {
      alert('Insira um valor de retenção válido.');
      return;
    }

    if (hasOnChainEcoin && amountWei > ecoinBalanceWei) {
      alert('Saldo insuficiente de eCoin na carteira.');
      return;
    }

    const exactStakeValue =
      selectedStakePercent === 100 && hasOnChainEcoin
        ? formatExactUnits(ecoinBalanceWei, TOKEN_DECIMALS)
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
      refetchEcoin();
      setTimeout(() => setStakeTxStatus('idle'), 900);
    } catch (err) {
      console.error('Erro na retenção de eCoin (Pool Stable):', err);
      setStakeTxStatus('error');
      setTimeout(() => setStakeTxStatus('idle'), 1500);
    }
  };

  // Aquisição de CS (USDT ou eDollar) e Ativação do Bot
  const handleAcquireCSAndActivate = async () => {
    if (!isStakeActive) {
      alert('Retenção de Ações inativa. Realize a alocação de eCoin (BTM) primeiro.');
      return;
    }

    const normalized = getNormalizedNumericAmount(csInput.value);
    if (!normalized) {
      alert('Insira um valor válido de ecGas.');
      return;
    }

    const parsed =
      selectedCsPercent === 100 && hasOnChainCsBalance
        ? activeCsBalanceWei
        : safeParseUnits(normalized, TOKEN_DECIMALS);

    if (parsed === null || parsed <= 0n) {
      alert('Insira um valor válido de ecGas.');
      return;
    }

    if (hasOnChainCsBalance && parsed > activeCsBalanceWei) {
      alert(`Saldo insuficiente de ${csToken} na carteira.`);
      return;
    }

    if (selectedCsPercent !== 100 && normalized !== csInput.value) {
      csInput.setValue(normalized);
    }

    try {
      gasHandledRef.current = false;
      txState.setState('wallet');

      if (csToken === 'USDT') {
        await gas.buyGasUSDT(parsed);
      } else {
        await gas.buyGasEUSD(parsed);
      }

      txState.setState('idle');
      router.push('/eCoinShareHolder/ecnTradingDEXBot/runningBot');
    } catch (err) {
      console.error('Erro na aquisição do ecGas Stable / Ativação do Bot:', err);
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
          <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 block">
            Stablecoin DEX Arbitrage
          </span>
          <h1 className="text-lg font-bold text-white uppercase tracking-wide">
            <span translate="no" data-no-translate="true" className="notranslate">
              {market ? market.replace('-', ' / ').toUpperCase() : 'STABLE'}
            </span>{' '}
            Bot
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border ${
              isStakeActive
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                : 'bg-amber-500/10 text-amber-500 border-amber-500/20'
            }`}
          >
            {isStakeActive ? '● STAKE ATIVO' : '○ REQUER STAKE'}
          </span>
        </div>
      </div>

      {/* SEÇÃO 1: ALOCAR MARGEM DE LUCROS (STAKING DE ECOIN) */}
      <div className="bg-[#12181F] border border-emerald-500/20 rounded-2xl p-4 mb-5 shadow-lg">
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
              className="text-emerald-400 hover:text-emerald-300 cursor-pointer"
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
            className="notranslate text-emerald-400 font-bold font-mono"
          >
            {displayEcoinWalletBal} eCoin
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
            className={`notranslate w-full bg-[#0B0E14] border rounded-xl pl-3 pr-16 py-2.5 text-sm font-mono font-bold text-emerald-400 focus:outline-none ${
              isStakeInsufficient
                ? 'border-red-500/70 focus:border-red-500'
                : 'border-gray-700 focus:border-emerald-500'
            }`}
          />
          <span
            translate="no"
            data-no-translate="true"
            className="notranslate absolute right-3 top-3 text-xs font-bold text-gray-400"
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
                    ? 'bg-emerald-500 text-black font-bold'
                    : 'bg-gray-800 text-gray-300 hover:bg-emerald-500/20 hover:text-emerald-400'
                }`}
              >
                {pct}%
              </button>
            );
          })}
        </div>

        <div className="bg-[#0B0E14] p-3 rounded-xl flex justify-between items-center text-xs mb-3">
          <div>
            <span className="text-gray-400 block">Sua Retenção Ativa (Pool Stable)</span>
            <span
              translate="no"
              data-no-translate="true"
              className="notranslate text-emerald-400 font-bold font-mono text-sm"
            >
              {formatFallbackDisplay(Number(mining.userStake || 0), 4)} eCoin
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
          className="w-full py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold rounded-xl text-xs transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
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

      {/* SEÇÃO 2: BUY PROFIT CAPACITY (CS — USDT / eDollar) */}
      <div className="bg-[#12181F] border border-emerald-500/20 rounded-2xl p-4 mb-6 shadow-lg">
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
              className="text-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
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

        {/* SELEÇÃO USDT / EUSD */}
        <div
          translate="no"
          data-no-translate="true"
          className="notranslate flex gap-2 mb-3"
        >
          <button
            type="button"
            onClick={() => handleSelectCsToken('USDT')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              csToken === 'USDT'
                ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-400'
                : 'bg-gray-800 border border-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            USDT
          </button>
          <button
            type="button"
            onClick={() => handleSelectCsToken('EUSD')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              csToken === 'EUSD'
                ? 'bg-blue-500/20 border border-blue-500 text-blue-400'
                : 'bg-gray-800 border border-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            eDollar (E-USD)
          </button>
        </div>

        <div className="flex justify-between items-center text-[11px] text-gray-400 mb-1">
          <span>
            Valor do Bot Gas{' '}
            <span translate="no" data-no-translate="true" className="notranslate">
              ({csToken})
            </span>
          </span>
          <span>
            Disponível:{' '}
            <span
              translate="no"
              data-no-translate="true"
              className="notranslate text-emerald-400 font-bold font-mono"
            >
              {displayActiveCsWalletBal} {csToken}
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
            className={`notranslate w-full bg-[#0B0E14] border rounded-xl pl-3 pr-16 py-2.5 text-sm font-mono font-bold text-emerald-400 focus:outline-none disabled:opacity-40 ${
              isCsInsufficient
                ? 'border-red-500/70 focus:border-red-500'
                : 'border-gray-700 focus:border-emerald-500'
            }`}
          />
          <span
            translate="no"
            data-no-translate="true"
            className="notranslate absolute right-3 top-3 text-xs font-bold text-gray-400"
          >
            {csToken}
          </span>
        </div>

        {isCsInsufficient && (
          <p className="text-[11px] text-red-400 mb-2">
            Saldo insuficiente de{' '}
            <span translate="no" data-no-translate="true" className="notranslate">
              {csToken}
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
                    ? 'bg-emerald-500 text-black font-bold'
                    : 'bg-gray-800 text-gray-300 hover:bg-emerald-500/20 hover:text-emerald-400'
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
              className="notranslate text-emerald-400 font-bold font-mono shrink-0"
            >
              {maxCapacity} {csToken}
            </span>
          </div>
          <p className="text-[10px] text-gray-500 mt-1">
            <span translate="no" data-no-translate="true" className="notranslate font-mono">
              {csDisplayVal} {csToken}
            </span>{' '}
            de{' '}
            <span translate="no" data-no-translate="true" className="notranslate">
              ecGas
            </span>{' '}
            libera até{' '}
            <span translate="no" data-no-translate="true" className="notranslate font-mono">
              +{profitCap} {csToken}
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
              : `Comprar ecGas & Activar Bot com ${csToken}`
          }
          className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-extrabold rounded-xl hover:brightness-110 shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          onClick={handleAcquireCSAndActivate}
        />
      </div>

      <PPPInfoModal isOpen={showPPPInfo} onClose={() => setShowPPPInfo(false)} />
      <CSInfoModal isOpen={showCSInfo} onClose={() => setShowCSInfo(false)} />
    </div>
  );
}