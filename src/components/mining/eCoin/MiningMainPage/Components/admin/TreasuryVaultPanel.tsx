"use client";

import React, { useState } from "react";
import { Wallet } from "lucide-react";
import { useWriteContract, usePublicClient } from "wagmi";
import { bsc } from "wagmi/chains";
import { parseUnits, isAddress, erc20Abi } from "viem";
import {
  treasuryAbi,
  TreasuryECoinAssetSymbol,
  formatTokenAmount,
  sanitizeDecimalInput,
  getRowMetricSize,
  AdminFeedbackState,
  ExecuteTxFn,
} from "@/components/mining/eCoin/MiningMainPage/Components/admin/eCoinProtocol/adminProtocolConfig";
import { AdminCard } from "./AdminSharedUI";

type TreasuryVaultPanelProps = {
  treasuryAddress: `0x${string}`;
  ecoinTokenAddress?: `0x${string}`;
  treasuryBN: bigint;
  treasuryBNBBN?: bigint;
  isTreasuryOwner?: boolean;
  busyAction: string | null;
  onFeedback: (fb: AdminFeedbackState) => void;
  executeTx: ExecuteTxFn;
};

export function TreasuryVaultPanel({
  treasuryAddress,
  ecoinTokenAddress,
  treasuryBN,
  treasuryBNBBN = 0n,
  isTreasuryOwner = true,
  busyAction,
  onFeedback,
  executeTx,
}: TreasuryVaultPanelProps) {
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient({ chainId: bsc.id });

  const [asset, setAsset] = useState<TreasuryECoinAssetSymbol>("ECOIN");
  const [treasuryAmount, setTreasuryAmount] = useState("");
  const [treasuryWallet, setTreasuryWallet] = useState("");

  const isNativeBNB = asset === "BNB";
  const availableBalanceBN = isNativeBNB ? treasuryBNBBN : treasuryBN;

  const treasuryRowStr = formatTokenAmount(treasuryBN, 2, 4);
  const bnbRowStr = formatTokenAmount(treasuryBNBBN, 4, 6);

  async function handleDepositTreasury() {
    const cleanAmount = sanitizeDecimalInput(treasuryAmount);
    if (!cleanAmount) {
      onFeedback({
        type: "error",
        message: `Insira um valor válido em ${asset} para depósito.`,
      });
      return;
    }

    const parsed = parseUnits(cleanAmount, 18);

    if (isNativeBNB) {
      await executeTx(
        "depositTreasury",
        `Depósito de ${cleanAmount} BNB no Treasury concluído.`,
        () =>
          writeContractAsync({
            address: treasuryAddress,
            abi: treasuryAbi,
            functionName: "depositBNB",
            value: parsed,
            chainId: bsc.id,
          }),
        () => setTreasuryAmount("")
      );
      return;
    }

    if (!ecoinTokenAddress) {
      onFeedback({
        type: "error",
        message: "Endereço do token eCoin não configurado.",
      });
      return;
    }

    await executeTx(
      "depositTreasury",
      `Depósito administrativo de ${cleanAmount} eCoin no Treasury concluído.`,
      async () => {
        const approveHash = await writeContractAsync({
          address: ecoinTokenAddress,
          abi: erc20Abi,
          functionName: "approve",
          args: [treasuryAddress, parsed],
          chainId: bsc.id,
        });
        if (publicClient) {
          await publicClient.waitForTransactionReceipt({ hash: approveHash });
        }
        // Usa depositAdmin (onlyOwner) alinhado ao TreasuryVaultUpgradeable
        return writeContractAsync({
          address: treasuryAddress,
          abi: treasuryAbi,
          functionName: "depositAdmin",
          args: [ecoinTokenAddress, parsed],
          chainId: bsc.id,
        });
      },
      () => setTreasuryAmount("")
    );
  }

  async function handleWithdrawTreasury() {
    if (!isTreasuryOwner) {
      onFeedback({
        type: "error",
        message:
          "Carteira conectada não é o Owner do TreasuryVaultUpgradeable.",
      });
      return;
    }

    const cleanAmount = sanitizeDecimalInput(treasuryAmount);
    const target = treasuryWallet.trim();

    if (!isAddress(target)) {
      onFeedback({
        type: "error",
        message: "Carteira de destino inválida para saque do Treasury.",
      });
      return;
    }
    if (!cleanAmount) {
      onFeedback({
        type: "error",
        message: `Insira um valor válido em ${asset} para saque.`,
      });
      return;
    }

    const parsed = parseUnits(cleanAmount, 18);

    if (parsed > availableBalanceBN) {
      onFeedback({
        type: "error",
        message: `Saldo insuficiente no Treasury (${formatTokenAmount(
          availableBalanceBN,
          2,
          6
        )} ${asset} disponível).`,
      });
      return;
    }

    if (isNativeBNB) {
      await executeTx(
        "withdrawTreasury",
        `Saque de ${cleanAmount} BNB do Treasury enviado para ${target.slice(
          0,
          6
        )}...${target.slice(-4)}.`,
        () =>
          writeContractAsync({
            address: treasuryAddress,
            abi: treasuryAbi,
            functionName: "withdrawBNB",
            args: [parsed, target as `0x${string}`],
            chainId: bsc.id,
          }),
        () => {
          setTreasuryAmount("");
          setTreasuryWallet("");
        }
      );
      return;
    }

    if (!ecoinTokenAddress) {
      onFeedback({
        type: "error",
        message: "Endereço do token eCoin não configurado.",
      });
      return;
    }

    await executeTx(
      "withdrawTreasury",
      `Saque de ${cleanAmount} eCoin do Treasury enviado para ${target.slice(
        0,
        6
      )}...${target.slice(-4)}.`,
      () =>
        writeContractAsync({
          address: treasuryAddress,
          abi: treasuryAbi,
          functionName: "withdraw",
          // ORDEM EXATA DO CONTRATO TreasuryVaultUpgradeable: (token, amount, to)
          args: [ecoinTokenAddress, parsed, target as `0x${string}`],
          chainId: bsc.id,
        }),
      () => {
        setTreasuryAmount("");
        setTreasuryWallet("");
      }
    );
  }

  return (
    <AdminCard
      title="Treasury Vault (eCoin & BNB)"
      subtitle="Depósito administrativo e saque institucional (onlyOwner)"
      icon={Wallet}
    >
      <div className="space-y-4">
        <div className="bg-black/40 rounded-2xl p-3.5 sm:p-4 font-mono space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="min-w-0 flex-1 text-[11px] sm:text-xs text-white/50 truncate">
              Saldo Treasury eCoin:
            </span>
            <span
              className={`shrink-0 ${getRowMetricSize(
                treasuryRowStr
              )} text-emerald-400 font-bold tabular-nums whitespace-nowrap transition-all duration-150`}
            >
              {treasuryRowStr} <span className="whitespace-nowrap">eCoin</span>
            </span>
          </div>
          <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/5">
            <span className="min-w-0 flex-1 text-[11px] sm:text-xs text-white/50 truncate">
              Saldo Treasury BNB:
            </span>
            <span
              className={`shrink-0 ${getRowMetricSize(
                bnbRowStr
              )} text-amber-300 font-bold tabular-nums whitespace-nowrap transition-all duration-150`}
            >
              {bnbRowStr} <span className="whitespace-nowrap">BNB</span>
            </span>
          </div>
        </div>

        <select
          value={asset}
          onChange={(e) => setAsset(e.target.value as TreasuryECoinAssetSymbol)}
          className="w-full bg-black border border-white/10 focus:border-[#D4AF37]/50 outline-none rounded-2xl px-4 py-3.5 text-white font-mono text-xs cursor-pointer"
        >
          <option value="ECOIN">eCoin</option>
          <option value="BNB">BNB (Nativo)</option>
        </select>

        <input
          type="text"
          inputMode="decimal"
          placeholder={`Quantidade em ${asset}`}
          value={treasuryAmount}
          onChange={(e) => setTreasuryAmount(e.target.value)}
          className="w-full bg-black border border-white/10 focus:border-[#D4AF37]/50 outline-none rounded-2xl px-4 py-3.5 text-white font-mono text-xs"
        />

        <input
          placeholder="Carteira destino para saque (0x...)"
          value={treasuryWallet}
          onChange={(e) => setTreasuryWallet(e.target.value)}
          className="w-full bg-black border border-white/10 focus:border-[#D4AF37]/50 outline-none rounded-2xl px-4 py-3.5 text-white font-mono text-xs"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            disabled={busyAction !== null || !isTreasuryOwner}
            onClick={handleDepositTreasury}
            className="bg-emerald-500 hover:bg-emerald-400 text-black font-black py-3.5 px-3 rounded-2xl text-[11px] sm:text-xs uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            {busyAction === "depositTreasury"
              ? "A Depositar..."
              : isNativeBNB
              ? "Deposit BNB"
              : "Approve & Deposit"}
          </button>

          <button
            type="button"
            disabled={busyAction !== null || !isTreasuryOwner}
            onClick={handleWithdrawTreasury}
            className="bg-red-500 hover:bg-red-400 text-black font-black py-3.5 px-3 rounded-2xl text-[11px] sm:text-xs uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            {busyAction === "withdrawTreasury"
              ? "A Sacar..."
              : `Withdraw ${asset}`}
          </button>
        </div>
      </div>
    </AdminCard>
  );
}