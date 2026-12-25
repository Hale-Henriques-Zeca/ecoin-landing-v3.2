'use client';

import React from 'react';
import { History, Flame, ArrowDownRight } from 'lucide-react';
import { useBuybackOnChain } from '@/hooks/buyback/useBuybackOnChain';

function formatRelativeTime(ts: number) {
  const diff = Math.floor(Date.now() / 1000) - ts;
  if (diff < 60) return 'Agora mesmo';
  if (diff < 3600) return `Há ${Math.floor(diff / 60)} min`;
  if (diff < 86400) return `Há ${Math.floor(diff / 3600)}h`;
  return `Há ${Math.floor(diff / 86400)}d`;
}

export default function BuyBackHistory() {
  const { trades, hasExecutor } = useBuybackOnChain(10);

  return (
    <div className="bg-[#12181F] border border-gray-800 rounded-2xl p-4">
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-xs font-bold text-gray-300 uppercase tracking-wider flex items-center gap-1.5">
          <History className="w-4 h-4 text-[#D4AF37]" />
          Histórico de Buy-Back & Sell-Back
        </h3>
      </div>

      {!hasExecutor || trades.length === 0 ? (
        <div className="bg-[#0B0E14] p-4 rounded-xl border border-gray-800 text-center text-xs text-gray-500">
          {hasExecutor
            ? 'Nenhuma operação corporativa executada on-chain ainda.'
            : 'Aguardando deploy do EcosystemBuybackExecutor para listar operações.'}
        </div>
      ) : (
        <div className="space-y-2">
          {trades.map((tx, idx) => {
            const isBuy = tx.tradeType === 0;
            return (
              <div
                key={`${tx.timestamp}-${idx}`}
                className="bg-[#0B0E14] p-2.5 rounded-xl border border-gray-800 flex justify-between items-center"
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`p-1.5 rounded-lg ${
                      isBuy ? 'bg-orange-500/10 text-orange-400' : 'bg-cyan-500/10 text-cyan-400'
                    }`}
                  >
                    {isBuy ? <Flame className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block">
                      {isBuy
                        ? `Buy-Back: ${tx.amountOut.toLocaleString('en-US', { maximumFractionDigits: 2 })} eCoin`
                        : `Sell-Back: ${tx.amountIn.toLocaleString('en-US', { maximumFractionDigits: 2 })} eCoin`}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      {tx.strategyNote || `${tx.executor.slice(0, 6)}...${tx.executor.slice(-4)}`}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-xs font-bold text-[#00FF9C] block">
                    ${(isBuy ? tx.amountIn : tx.amountOut).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[10px] text-gray-500">{formatRelativeTime(tx.timestamp)}</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}