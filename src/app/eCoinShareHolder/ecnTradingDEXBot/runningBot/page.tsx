'use client';

import { useState, useMemo } from 'react';
import { useAccount, useReadContracts } from 'wagmi';
import { formatUnits } from 'viem';
import { RunningBotItem } from '../types/ecnTrading';

// Contratos, ABIs e Hooks para status real do Bot Gas (ecGas)
import { CONTRACTS } from '@/lib/contracts/contracts';
import { eCoinMiningStakingAbi } from '@/lib/abis/eCoinMining/eCoinMiningStakingAbi';
import { useMiningStakingeCoin } from '@/hooks/eCoinMining/useMiningStakingeCoin';
import { useMiningStakingeDollar } from '@/hooks/eDollarMining/useMiningStakingeDollar';
import { useEcGas } from '@/hooks/eDollarMining/useEcGas';

// Componentes e Modais exclusivos eCoin
import ECoinAddMarginModal from './components/eCoin/AddMarginModal';
import ECoinRemoveMarginModal from './components/eCoin/RemoveMarginModal';
import ECoinAddCapacityModal from './components/eCoin/AddCapacityModal';
import ECoinWithdrawProfitModal from './components/eCoin/WithdrawProfitModal';
import ECoinBotDetailsModal from './components/eCoin/BotDetailsModal';
import ECoinBotCapitalProfitGrid from './components/eCoin/BotCapitalProfitGrid';

// Componentes e Modais exclusivos USDT & eDollar
import EDollarAddMarginModal from './components/eDollar/AddMarginModal';
import EDollarRemoveMarginModal from './components/eDollar/RemoveMarginModal';
import EDollarAddCapacityModal from './components/eDollar/AddCapacityModal';
import EDollarWithdrawProfitModal from './components/eDollar/WithdrawProfitModal';
import EDollarBotDetailsModal from './components/eDollar/BotDetailsModal';
import EDollarBotCapitalProfitGrid from './components/eDollar/BotCapitalProfitGrid';

// Estrutura base apenas de configuração dos bots (sem valores financeiros inventados)
const BASE_BOTS: Omit<RunningBotItem, 'status'>[] = [
  {
    id: '1',
    pair: 'E-Coin Bot',
    capitalTrading: '—',
    capitalTradingUsd: 'Exclusivo eCoin Pool',
    lucroRealizado: '—',
    lucroRealizadoPercent: '0.00%',
    lucroNaoRealizado: '—',
    lucroNaoRealizadoPercent: '0.00%',
    poolShare: '0.00%',
    capacityRemaining: 0,
  },
  {
    id: '3',
    pair: 'USDT Bot',
    capitalTrading: '—',
    capitalTradingUsd: '—',
    lucroRealizado: '—',
    lucroRealizadoPercent: '0.00%',
    lucroNaoRealizado: '—',
    lucroNaoRealizadoPercent: '0.00%',
    poolShare: '0.00%',
    capacityRemaining: 0,
  },
  {
    id: '4',
    pair: 'eDollar Bot',
    capitalTrading: '—',
    capitalTradingUsd: '—',
    lucroRealizado: '—',
    lucroRealizadoPercent: '0.00%',
    lucroNaoRealizado: '—',
    lucroNaoRealizadoPercent: '0.00%',
    poolShare: '0.00%',
    capacityRemaining: 0,
  },
];

function isECoinEcosystemBot(bot: Pick<RunningBotItem, 'pair'> | null): boolean {
  if (!bot) return false;
  const label = bot.pair.toLowerCase();
  return label.includes('e-coin') || label.includes('ecoin');
}

function isEDollarBotItem(bot: Pick<RunningBotItem, 'pair'>): boolean {
  const label = bot.pair.toLowerCase();
  return label.includes('edollar') || label.includes('e-usd');
}

export default function RunningBotPage() {
  const { address } = useAccount();
  const [activeTab, setActiveTab] = useState<'LIVE' | 'STOPPED'>('LIVE');

  // =========================================================================
  // 1. STATUS REAL DO GÁS — ECOSSISTEMA ECOIN (E-Coin Bot)
  // =========================================================================
  const miningECoin = useMiningStakingeCoin();
  const { data: ecoinReads } = useReadContracts({
    contracts: address
      ? [
          {
            abi: eCoinMiningStakingAbi,
            address: CONTRACTS.eCoin_Mining_Staking_eCoin,
            chainId: 56,
            functionName: 'preview',
            args: [address],
          },
          {
            abi: eCoinMiningStakingAbi,
            address: CONTRACTS.eCoin_Mining_Staking_eCoin,
            chainId: 56,
            functionName: 'users',
            args: [address],
          },
          {
            abi: eCoinMiningStakingAbi,
            address: CONTRACTS.eCoin_Mining_Staking_eCoin,
            chainId: 56,
            functionName: 'isMiningActive',
            args: [address],
          },
        ]
      : [],
    query: {
      enabled: Boolean(address),
      refetchInterval: 10000,
    },
  });

  const ecoinPreview =
    address && ecoinReads?.[0]?.status === 'success'
      ? (ecoinReads[0].result as readonly [bigint, bigint, bigint, bigint, boolean])
      : undefined;

  const ecoinRemaining = ecoinPreview
    ? Number(formatUnits(ecoinPreview[1] ?? 0n, 18))
    : Number(miningECoin.previewData?.remainingCapacity ?? 0);

  const ecoinUserTuple =
    address && ecoinReads?.[1]?.status === 'success'
      ? (ecoinReads[1].result as readonly [bigint, bigint, bigint])
      : undefined;

  const ecoinStaked = ecoinUserTuple
    ? Number(formatUnits(ecoinUserTuple[0] ?? 0n, 18))
    : Number(miningECoin.userStake ?? 0);

  const ecoinStakeActive = ecoinStaked > 0 || Boolean(miningECoin.isMiningActive);

  const ecoinWillMine =
    ecoinPreview !== undefined
      ? Boolean(ecoinPreview[4])
      : ecoinReads?.[2]?.status === 'success'
      ? Boolean(ecoinReads[2].result)
      : ecoinRemaining > 0 && ecoinStakeActive;

  const isECoinBotLive = ecoinRemaining > 0 && ecoinWillMine;

  // =========================================================================
  // 2. STATUS REAL DO GÁS — ECOSSISTEMA EDOLLAR / USDT (USDT Bot & eDollar Bot)
  // =========================================================================
  const miningEDollar = useMiningStakingeDollar();
  const gasEDollar = useEcGas(address);

  const edollarPreview = gasEDollar.preview;
  const edollarRemaining =
    edollarPreview && edollarPreview[2] !== undefined
      ? Number(formatUnits(edollarPreview[2], 18))
      : Number(miningEDollar.remainingCapacity || 0);

  const edollarStakeActive =
    Number(miningEDollar.userStake || 0) > 0 || Boolean(miningEDollar.stakeActive);

  const isEDollarBotLive = edollarRemaining > 0 && edollarStakeActive;

  // =========================================================================
  // 3. CLASSIFICAÇÃO DINÂMICA DOS BOTS (LIVE vs STOPPED)
  // =========================================================================
  const botsWithLiveStatus: RunningBotItem[] = useMemo(() => {
    return BASE_BOTS.map((bot) => {
      const isECoin = isECoinEcosystemBot(bot);
      const isLive = isECoin ? isECoinBotLive : isEDollarBotLive;
      const remaining = isECoin ? ecoinRemaining : edollarRemaining;

      return {
        ...bot,
        status: isLive ? 'LIVE' : 'STOPPED',
        capacityRemaining: remaining,
      };
    });
  }, [isECoinBotLive, isEDollarBotLive, ecoinRemaining, edollarRemaining]);

  const filteredBots = useMemo(
    () => botsWithLiveStatus.filter((b) => b.status === activeTab),
    [botsWithLiveStatus, activeTab]
  );

  const liveCount = useMemo(
    () => botsWithLiveStatus.filter((b) => b.status === 'LIVE').length,
    [botsWithLiveStatus]
  );
  const stoppedCount = useMemo(
    () => botsWithLiveStatus.filter((b) => b.status === 'STOPPED').length,
    [botsWithLiveStatus]
  );

  // Modais de Gestão
  const [selectedBot, setSelectedBot] = useState<RunningBotItem | null>(null);
  const [showMarginModal, setShowMarginModal] = useState(false);
  const [showRemoveMarginModal, setShowRemoveMarginModal] = useState(false);
  const [showCapacityModal, setShowCapacityModal] = useState(false);
  const [showWithdrawProfitModal, setShowWithdrawProfitModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [detailsDefaultTab, setDetailsDefaultTab] = useState<'metrics' | 'history'>('metrics');

  const handleOpenMargin = (bot: RunningBotItem) => {
    setSelectedBot(bot);
    setShowMarginModal(true);
  };

  const handleOpenRemoveMargin = (bot: RunningBotItem) => {
    setSelectedBot(bot);
    setShowRemoveMarginModal(true);
  };

  const handleOpenCapacity = (bot: RunningBotItem) => {
    setSelectedBot(bot);
    setShowCapacityModal(true);
  };

  const handleOpenWithdrawProfit = (bot: RunningBotItem) => {
    setSelectedBot(bot);
    setShowWithdrawProfitModal(true);
  };

  const handleOpenDetails = (bot: RunningBotItem, defaultTab: 'metrics' | 'history') => {
    setSelectedBot(bot);
    setDetailsDefaultTab(defaultTab);
    setShowDetailsModal(true);
  };

  const isSelectedECoin = isECoinEcosystemBot(selectedBot);

  return (
    <div className="min-h-screen bg-[#0B0E14] text-white pb-24 px-4 pt-4">
      {/* Cabeçalho de Navegação */}
      <h1 className="text-xl font-bold text-[#D4AF37] mb-1">Meus Robôs Ativos</h1>
      <p className="text-xs text-gray-400 mb-5">
        Acompanhe a performance em tempo real, gerencie margens e expanda sua capacidade de lucro pelo Bot Gas (BG).
      </p>

      {/* Seletor de Tabs (LIVE / STOPPED) */}
      <div className="flex gap-2 border-b border-gray-800 pb-2 mb-4">
        <button
          onClick={() => setActiveTab('LIVE')}
          className={`text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
            activeTab === 'LIVE'
              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Robôs Em Execução ({liveCount})
        </button>
        <button
          onClick={() => setActiveTab('STOPPED')}
          className={`text-xs font-bold px-3 py-1.5 rounded-lg transition cursor-pointer ${
            activeTab === 'STOPPED'
              ? 'bg-red-500/15 text-red-400 border border-red-500/30'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Parados / Finalizados ({stoppedCount})
        </button>
      </div>

      {/* Estado Vazio */}
      {filteredBots.length === 0 ? (
        <div className="bg-[#12181F] border border-gray-800 rounded-2xl p-8 text-center">
          <p className="text-sm font-bold text-gray-300 mb-1">
            {activeTab === 'LIVE'
              ? 'Nenhum robô em execução no momento.'
              : 'Nenhum robô parado ou pausado.'}
          </p>
          <p className="text-xs text-gray-500">
            {activeTab === 'LIVE'
              ? 'Os robôs sem Bot Gas (ecGas) ou pausados são movidos automaticamente para "Parados / Finalizados".'
              : 'Todos os seus robôs estão com Bot Gas (ecGas) ativo.'}
          </p>
        </div>
      ) : (
        /* Lista de Cartões dos Bots */
        <div className="space-y-4">
          {filteredBots.map((bot) => {
            const isECoinBot = isECoinEcosystemBot(bot);
            const isEDollarBot = isEDollarBotItem(bot);
            const isLive = bot.status === 'LIVE';

            const cardBorderClass = !isLive
              ? 'border-red-500/25 hover:border-red-500/40'
              : isECoinBot
              ? 'border-[#D4AF37]/25 hover:border-[#D4AF37]/50'
              : isEDollarBot
              ? 'border-blue-500/25 hover:border-blue-500/50'
              : 'border-gray-800 hover:border-emerald-500/40';

            const badgeClass = isECoinBot
              ? 'bg-[#D4AF37]/15 text-[#D4AF37] border-[#D4AF37]/30'
              : isEDollarBot
              ? 'bg-blue-500/15 text-blue-400 border-blue-500/30'
              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

            const badgeLabel = isECoinBot
              ? 'ECOIN POOL'
              : isEDollarBot
              ? 'EDOLLAR • E-USD'
              : 'STABLE • USDT';

            return (
              <div
                key={bot.id}
                className={`bg-[#12181F] border rounded-2xl p-4 shadow-lg transition ${cardBorderClass}`}
              >
                <div className="flex justify-between items-center mb-3">
                  <div className="flex items-center gap-2">
                    <span
                      className={`font-bold text-sm ${
                        isEDollarBot ? 'text-blue-400' : 'text-[#D4AF37]'
                      }`}
                    >
                      {bot.pair}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${badgeClass}`}
                    >
                      {badgeLabel}
                    </span>
                  </div>

                  {isLive ? (
                    <span className="text-[10px] bg-emerald-500/20 text-emerald-400 font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      LIVE
                    </span>
                  ) : (
                    <span className="text-[10px] bg-red-500/20 text-red-400 font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1 border border-red-500/30">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400" />
                      PAUSED / NO GAS
                    </span>
                  )}
                </div>

                {/* Grid Modular Isolado por Ecossistema (100% On-Chain) */}
                {isECoinBot ? (
                  <ECoinBotCapitalProfitGrid
                    bot={bot}
                    onOpenAddMargin={handleOpenMargin}
                    onOpenRemoveMargin={handleOpenRemoveMargin}
                    onOpenAddCapacity={handleOpenCapacity}
                    onOpenWithdrawProfit={handleOpenWithdrawProfit}
                  />
                ) : (
                  <EDollarBotCapitalProfitGrid
                    bot={bot}
                    onOpenAddMargin={handleOpenMargin}
                    onOpenRemoveMargin={handleOpenRemoveMargin}
                    onOpenAddCapacity={handleOpenCapacity}
                    onOpenWithdrawProfit={handleOpenWithdrawProfit}
                  />
                )}

                {/* Detalhes & Histórico */}
                <div className="grid grid-cols-2 gap-2 text-center text-xs pt-1">
                  <button
                    onClick={() => handleOpenDetails(bot, 'metrics')}
                    className="py-2 bg-gray-800/80 text-gray-300 rounded-xl hover:bg-gray-700 transition font-bold cursor-pointer"
                  >
                    Detalhes
                  </button>
                  <button
                    onClick={() => handleOpenDetails(bot, 'history')}
                    className="py-2 bg-gray-800/80 text-gray-300 rounded-xl hover:bg-gray-700 transition font-bold cursor-pointer"
                  >
                    Histórico
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modais Dedicados ao Ecossistema eCoin */}
      {isSelectedECoin ? (
        <>
          <ECoinAddMarginModal
            bot={selectedBot}
            isOpen={showMarginModal}
            onClose={() => setShowMarginModal(false)}
          />
          <ECoinRemoveMarginModal
            bot={selectedBot}
            isOpen={showRemoveMarginModal}
            onClose={() => setShowRemoveMarginModal(false)}
          />
          <ECoinAddCapacityModal
            bot={selectedBot}
            isOpen={showCapacityModal}
            onClose={() => setShowCapacityModal(false)}
          />
          <ECoinWithdrawProfitModal
            bot={selectedBot}
            isOpen={showWithdrawProfitModal}
            onClose={() => setShowWithdrawProfitModal(false)}
          />
          <ECoinBotDetailsModal
            bot={selectedBot}
            isOpen={showDetailsModal}
            defaultTab={detailsDefaultTab}
            onClose={() => setShowDetailsModal(false)}
          />
        </>
      ) : (
        /* Modais Dedicados ao Ecossistema USDT / eDollar */
        <>
          <EDollarAddMarginModal
            bot={selectedBot}
            pairName={selectedBot?.pair ?? ''}
            isOpen={showMarginModal}
            onClose={() => setShowMarginModal(false)}
          />
          <EDollarRemoveMarginModal
            bot={selectedBot}
            isOpen={showRemoveMarginModal}
            onClose={() => setShowRemoveMarginModal(false)}
          />
          <EDollarAddCapacityModal
            bot={selectedBot}
            pairName={selectedBot?.pair ?? ''}
            isOpen={showCapacityModal}
            onClose={() => setShowCapacityModal(false)}
          />
          <EDollarWithdrawProfitModal
            bot={selectedBot}
            isOpen={showWithdrawProfitModal}
            onClose={() => setShowWithdrawProfitModal(false)}
          />
          <EDollarBotDetailsModal
            bot={selectedBot}
            pairName={selectedBot?.pair ?? ''}
            isOpen={showDetailsModal}
            initialTab={detailsDefaultTab}
            defaultTab={detailsDefaultTab}
            onClose={() => setShowDetailsModal(false)}
          />
        </>
      )}
    </div>
  );
}