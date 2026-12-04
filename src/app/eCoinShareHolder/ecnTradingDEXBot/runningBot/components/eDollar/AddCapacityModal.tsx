'use client';

import { useState, useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { parseUnits, formatUnits, erc20Abi } from 'viem';
import { useAccount, useReadContract } from 'wagmi';
import { CONTRACTS } from '@/lib/contracts/contracts';
import { useEcGas } from '@/hooks/eDollarMining/useEcGas';
import { useTransactionStateeDollar } from '@/hooks/eDollarMining/useTransactionStateeDollar';
import TxButton from '@/components/TxButton';

const BSC_USDT_FALLBACK = '0x55d398326f99059fF775485246999027B3197955' as const;

// Hook auxiliar de sanitização de inputs numéricos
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

interface AddCapacityModalProps {
  isOpen: boolean;
  onClose: () => void;
  pairName: string;
}

export default function AddCapacityModal({ isOpen, onClose, pairName }: AddCapacityModalProps) {
  const { address } = useAccount();
  const gas = useEcGas(address);
  const txState = useTransactionStateeDollar();
  const confirmedHandledRef = useRef(false);

  const [bgToken, setCsToken] = useState<'USDT' | 'EUSD'>('USDT');
  const bgInput = useSafeNumberInput('100');

  // Endereços dos Tokens USDT e EUSD
  const registry = CONTRACTS as Record<string, `0x${string}` | undefined>;
  const usdtAddress = registry.USDT ?? BSC_USDT_FALLBACK;
  const eusdAddress = registry.EUSD ?? registry.E_USD ?? registry.EDOLLAR;

  // Leitura On-Chain do Saldo em Carteira (USDT e EUSD)
  const { data: rawUsdtBalance, refetch: refetchUsdt } = useReadContract({
    address: usdtAddress,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: Boolean(isOpen && address && usdtAddress) },
  });

  const { data: rawEusdBalance, refetch: refetchEusd } = useReadContract({
    address: eusdAddress,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: address ? [address] : undefined,
    chainId: 56,
    query: { enabled: Boolean(isOpen && address && eusdAddress) },
  });

  useEffect(() => {
    if (gas.gasPending) {
      confirmedHandledRef.current = false;
      txState.setState('confirming');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gas.gasPending]);

  useEffect(() => {
    if (gas.gasConfirmed && !confirmedHandledRef.current) {
      confirmedHandledRef.current = true;
      txState.setState('success');
      refetchUsdt();
      refetchEusd();
      const timer = setTimeout(() => {
        txState.setState('idle');
        onClose();
      }, 900);
      return () => clearTimeout(timer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gas.gasConfirmed]);

  if (!isOpen) return null;

  const usdtWalletBal = rawUsdtBalance ? Number(formatUnits(rawUsdtBalance, 18)) : 0;
  const eusdWalletBal = rawEusdBalance ? Number(formatUnits(rawEusdBalance, 18)) : 0;
  const activeWalletBal = bgToken === 'USDT' ? usdtWalletBal : eusdWalletBal;

  const handleSetPercentage = (pct: number) => {
    const val = (activeWalletBal * pct) / 100;
    bgInput.setValue(val > 0 ? Number(val.toFixed(6)).toString() : '0');
  };

  const numVal = Number(bgInput.normalizedValue);
  const maxReturn = (numVal * 1.3).toFixed(2);
  const profitMargin = (numVal * 0.3).toFixed(2);

  const handleAcquireCS = async () => {
    if (!bgInput.isValid) {
      alert('Insira um valor válido de Bot Gas.');
      return;
    }

    try {
      confirmedHandledRef.current = false;
      txState.setState('wallet');
      const parsed = parseUnits(bgInput.normalizedValue, 18);

      if (bgToken === 'USDT') {
        await gas.buyGasUSDT(parsed);
      } else {
        await gas.buyGasEUSD(parsed);
      }

      txState.setState('idle');
      onClose();
    } catch (err) {
      console.error('Erro ao expandir Bot Gas:', err);
      txState.setState('error');
      setTimeout(() => txState.setState('idle'), 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-[#12181F] border border-emerald-500/30 rounded-2xl p-5 w-full max-w-md relative shadow-2xl">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-white cursor-pointer"
        >
          <X size={20} />
        </button>

        <h2 className="text-base font-bold text-emerald-400 mb-1 flex items-center gap-2">
          Expansão de Bot Gas (ecGas) — {pairName}
        </h2>
        <p className="text-xs text-gray-400 mb-4">
          Adquira mais teto (ecGas) para que seu robô continue gerando mais lucros.
        </p>

        {/* Seleção do Token */}
        <div className="flex gap-2 mb-3">
          <button
            type="button"
            onClick={() => setCsToken('USDT')}
            className={`flex-1 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              bgToken === 'USDT'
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
              bgToken === 'EUSD'
                ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-400'
                : 'bg-gray-800 border border-gray-700 text-gray-400 hover:text-white'
            }`}
          >
            eDollar (EUSD)
          </button>
        </div>

        <div className="flex items-center justify-between text-xs bg-[#0B0E14] p-3 rounded-xl border border-white/5 mb-3">
          <span className="text-gray-400">Saldo {bgToken} em Carteira:</span>
          <span className="text-emerald-400 font-bold font-mono">
            {activeWalletBal.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} {bgToken}
          </span>
        </div>

        <label className="text-xs text-gray-400 block mb-1">Valor do ecGas ({bgToken})</label>
        <div className="relative mb-3">
          <input
            type="text"
            inputMode="decimal"
            value={bgInput.value}
            onChange={(e) => bgInput.onChange(e.target.value)}
            placeholder="0.00"
            className="w-full bg-[#0B0E14] border border-gray-700 rounded-xl px-3 py-2.5 text-sm font-bold text-emerald-400 focus:outline-none focus:border-emerald-500"
          />
          <span className="absolute right-3 top-3 text-xs font-bold text-gray-400">{bgToken}</span>
        </div>

        {/* Porcentagens rápidas */}
        <div className="flex justify-between gap-2 mb-4">
          {[25, 50, 75, 100].map((pct) => (
            <button
              key={pct}
              type="button"
              onClick={() => handleSetPercentage(pct)}
              className="flex-1 py-1.5 bg-gray-800 text-xs text-gray-300 rounded-lg hover:bg-emerald-500/20 hover:text-emerald-400 transition cursor-pointer"
            >
              {pct}%
            </button>
          ))}
        </div>

        <div className="text-xs text-gray-400 space-y-1 mb-5 bg-[#0B0E14] p-3 rounded-xl border border-white/5">
          <div className="flex justify-between">
            <span>Retorno Total do Bot (130%):</span>
            <span className="text-emerald-400 font-bold">{maxReturn} {bgToken}</span>
          </div>
          <div className="flex justify-between">
            <span>Lucro dos 100% esperado (+30%):</span>
            <span className="text-emerald-400 font-bold">+{profitMargin} {bgToken}</span>
          </div>
        </div>

        <TxButton
          state={txState.state}
          idleText={`Comprar CS & Expandir com ${bgToken}`}
          onClick={handleAcquireCS}
          className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-black font-extrabold rounded-xl hover:brightness-110 shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
        />
      </div>
    </div>
  );
}