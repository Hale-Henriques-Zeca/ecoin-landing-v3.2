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

function useSafeNumberInput(initial = '') {
  const [value, setValue] = useState(initial);
  const onChange = (input: string) => {
    const raw = input.replace(',', '.').replace(/[^\d.]/g, '');
    if (/^\d*\.?\d*$/.test(raw)) {
      setValue(raw);
    }
  };
  const normalizedValue = value.replace(',', '.').trim() || '0';
  const isValid = value !== '' && !isNaN(Number(normalizedValue)) && Number(normalizedValue) > 0;
  return { value, normalizedValue, setValue, onChange, isValid };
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

  // Endereços dos Tokens USDT e EUSD
  const registry = CONTRACTS as Record<string, `0x${string}` | undefined>;
  const usdtAddress = registry.USDT ?? BSC_USDT_FALLBACK;
  const eusdAddress = registry.EUSD ?? registry.E_USD ?? registry.EDOLLAR;

  // Leitura On-Chain do Saldo em Carteira (USDT e EUSD)
  const { data: rawUsdtBalance, refetch: refetchUsdt } = useReadContract({
    address: usdtAddress,
    abi: ERC20_BALANCE_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: Boolean(address && usdtAddress) },
  });

  const { data: rawEusdBalance, refetch: refetchEusd } = useReadContract({
    address: eusdAddress,
    abi: ERC20_BALANCE_ABI,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: Boolean(address && eusdAddress) },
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
      (mining as { refetch?: () => void }).refetch?.();

      const timer = setTimeout(() => {
        setStakeTxStatus('idle');
      }, 900);
      return () => clearTimeout(timer);
    }
  }, [mining]);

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

  // Cálculos de Staking (PM — Seção 1)
  const walletBal = Number(mining.walletBalance ?? 0);
  const setStakePercentage = (pct: number) => {
    const val = (walletBal * pct) / 100;
    stakeInput.setValue(val > 0 ? Number(val.toFixed(6)).toString() : '0');
  };

  // Cálculos de Saldo e Percentagem do Bot Gas (CS — Seção 2)
  const usdtWalletBal = rawUsdtBalance ? Number(formatUnits(rawUsdtBalance, 18)) : 0;
  const eusdWalletBal = rawEusdBalance ? Number(formatUnits(rawEusdBalance, 18)) : 0;
  const activeCsWalletBal = csToken === 'USDT' ? usdtWalletBal : eusdWalletBal;

  const setCsPercentage = (pct: number) => {
    if (!isCanActivate) return;
    const val = (activeCsWalletBal * pct) / 100;
    csInput.setValue(val > 0 ? Number(val.toFixed(6)).toString() : '0');
  };

  const handleRetainStake = async () => {
    if (!stakeInput.isValid) {
      alert('Insira um valor de retenção válido.');
      return;
    }
    try {
      stakeHandledRef.current = false;
      setStakeTxStatus('wallet');
      await mining.stake(stakeInput.normalizedValue);
      setJustStaked(true);
      setStakeTxStatus('success');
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
      alert('Retenção de Ações inativa. Realize a alocação de eCoin (PM) primeiro.');
      return;
    }
    if (!csInput.isValid) {
      alert('Insira um valor válido de CS.');
      return;
    }

    try {
      gasHandledRef.current = false;
      txState.setState('wallet');
      const parsed = parseUnits(csInput.normalizedValue, 18);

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

  const csVal = Number(csInput.normalizedValue);
  const maxCapacity = (csVal * 1.3).toFixed(10);
  const profitCap = (csVal * 0.3).toFixed(10);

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
            {market ? market.replace('-', ' / ').toUpperCase() : 'STABLE'} Bot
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
            <span className="text-sm font-bold text-white">1. Alocar Bot Trading Margin (BTM)</span>
            <button
              onClick={() => setShowPPPInfo(true)}
              className="text-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex justify-between items-center text-[11px] text-gray-400 mb-1">
          <span>eCoin Disponível em Carteira:</span>
          <span className="text-emerald-400 font-bold">
            {Number(mining.walletBalance || 0).toLocaleString()} eCoin
          </span>
        </div>

        <div className="relative mb-3">
          <input
            inputMode="decimal"
            type="text"
            value={stakeInput.value}
            onChange={(e) => stakeInput.onChange(e.target.value)}
            placeholder="0.00"
            className="w-full bg-[#0B0E14] border border-gray-700 rounded-xl px-3 py-2.5 text-sm font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
          />
          <span className="absolute right-3 top-3 text-xs font-bold text-gray-400">eCoin</span>
        </div>

        <div className="flex justify-between gap-2 mb-4">
          {[25, 50, 75, 100].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => setStakePercentage(pct)}
              className="flex-1 py-1.5 bg-gray-800 text-xs text-gray-300 rounded-lg hover:bg-emerald-500/20 hover:text-emerald-400 transition cursor-pointer"
            >
              {pct}%
            </button>
          ))}
        </div>

        <div className="bg-[#0B0E14] p-3 rounded-xl flex justify-between items-center text-xs mb-3">
          <div>
            <span className="text-gray-400 block">Sua Retenção Ativa (Pool Stable)</span>
            <span className="text-emerald-400 font-bold text-sm">
              {Number(mining.userStake || 0).toLocaleString()} eCoin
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
          disabled={stakeTxStatus === 'wallet' || stakeTxStatus === 'confirming'}
          className="w-full py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 font-bold rounded-xl text-xs transition cursor-pointer disabled:opacity-50"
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
            <span className="text-sm font-bold text-white">2. Buy Bot Gas (ecGas)</span>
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
            <span>Efetue o stake de eCoin na Seção 1 para habilitar a emissão do Bot Gas (ecGas).</span>
          </div>
        )}

        {/* SELEÇÃO USDT / EUSD */}
        <div className="flex gap-2 mb-3">
          <button
            type="button"
            onClick={() => setCsToken('USDT')}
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
            onClick={() => setCsToken('EUSD')}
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
          <span>Valor do Bot Gas ({csToken})</span>
          <span className="text-emerald-400 font-bold">
            Disponível: {activeCsWalletBal.toLocaleString('en-US', { maximumFractionDigits: 4 })} {csToken}
          </span>
        </div>

        <div className="relative mb-3">
          <input
            inputMode="decimal"
            type="text"
            value={csInput.value}
            onChange={(e) => csInput.onChange(e.target.value)}
            disabled={!isCanActivate}
            placeholder="0.00"
            className="w-full bg-[#0B0E14] border border-gray-700 rounded-xl px-3 py-2.5 text-sm font-bold text-emerald-400 focus:outline-none focus:border-emerald-500 disabled:opacity-40"
          />
          <span className="absolute right-3 top-3 text-xs font-bold text-gray-400">{csToken}</span>
        </div>

        <div className="flex justify-between gap-2 mb-4">
          {[25, 50, 75, 100].map((pct) => (
            <button
              key={pct}
              type="button"
              disabled={!isCanActivate}
              onClick={() => setCsPercentage(pct)}
              className="flex-1 py-1.5 bg-gray-800 text-xs text-gray-300 rounded-lg hover:bg-emerald-500/20 hover:text-emerald-400 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {pct}%
            </button>
          ))}
        </div>

        <div className="text-xs text-gray-400 space-y-1 mb-4 bg-[#0B0E14] p-3 rounded-xl border border-white/5">
          <div className="flex justify-between">
            <span>Capacidade Máxima de Retorno (130%):</span>
            <span className="text-emerald-400 font-bold">
              {maxCapacity} {csToken}
            </span>
          </div>
          <p className="text-[10px] text-gray-500 mt-1">
            {csVal} {csToken} de ecGas libera até +{profitCap} {csToken} de lucro realizado via bot.
          </p>
        </div>

        <TxButton
          state={txState.state}
          disabled={!isCanActivate}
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