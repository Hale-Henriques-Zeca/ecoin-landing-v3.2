'use client';

import { X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

export default function PPPInfoModal({ isOpen, onClose }: Props) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#12181F] border border-yellow-500/30 rounded-2xl p-5 max-w-sm w-full text-white shadow-2xl relative">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white">
          <X className="w-5 h-5" />
        </button>
        <h3 className="text-lg font-bold text-yellow-400 mb-2">BTM (Bot Trading Margin)</h3>
        <p className="text-sm text-gray-300 leading-relaxed mb-4">
          A **Bot Trading Margin (BTM)** - define a quantidade de **eCoin em Staking** que você aloca neste Bot de Trading como o seu nivel de quota na distribuicao de lucros que o bot ecnTrading fizer no mercado DEX.
        </p>
        <p className="text-xs text-gray-400 leading-relaxed">
          Quanto maior for a quantia de eCoin alocada no (BTM) em relação ao total do pool, maior será a sua porcentagem de recebimento dos lucros gerados pelo Bot no pool comum, ate atingir o seu teto de 130% universais que sera consumido pelo (**Pool Share percentage (%)**) no rateio diário dos lucros gerados pelo ecnTrading bot no mercado DEX, do ecossistema eCoin.
        </p>
        <button
          onClick={onClose}
          className="mt-6 w-full py-2.5 bg-yellow-500 text-black font-semibold rounded-xl hover:bg-yellow-400 transition"
        >
          Entendido
        </button>
      </div>
    </div>
  );
}