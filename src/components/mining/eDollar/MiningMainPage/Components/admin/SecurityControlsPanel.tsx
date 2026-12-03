"use client";

import React, { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { useWriteContract, useReadContracts } from "wagmi";
import { bsc } from "wagmi/chains";
import { isAddress } from "viem";
import {
  treasuryAbi,
  AdminFeedbackState,
  ExecuteTxFn,
} from "@/components/mining/eDollar/MiningMainPage/Components/admin/eDollarProtocol/stablecoinAdminConfig";
import { AdminCard } from "./StablecoinSharedUI";

type SecurityControlsPanelProps = {
  treasuryAddress: `0x${string}`;
  isTreasuryOwner?: boolean;
  busyAction: string | null;
  onFeedback: (fb: AdminFeedbackState) => void;
  executeTx: ExecuteTxFn;
};

export function SecurityControlsPanel({
  treasuryAddress,
  isTreasuryOwner = true,
  busyAction,
  onFeedback,
  executeTx,
}: SecurityControlsPanelProps) {
  const { writeContractAsync } = useWriteContract();
  const [targetAddress, setTargetAddress] = useState("");

  const validTarget = isAddress(targetAddress.trim())
    ? (targetAddress.trim() as `0x${string}`)
    : undefined;

  const { data: roleStatus, refetch: refetchRoles } = useReadContracts({
    contracts: validTarget
      ? [
          {
            address: treasuryAddress,
            abi: treasuryAbi,
            functionName: "authorizedSpenders",
            args: [validTarget],
            chainId: bsc.id,
          },
          {
            address: treasuryAddress,
            abi: treasuryAbi,
            functionName: "authorizedCallers",
            args: [validTarget],
            chainId: bsc.id,
          },
        ]
      : [],
    query: {
      enabled: Boolean(validTarget),
    },
  });

  const isSpender =
    roleStatus?.[0]?.status === "success"
      ? Boolean(roleStatus[0].result)
      : undefined;
  const isCaller =
    roleStatus?.[1]?.status === "success"
      ? Boolean(roleStatus[1].result)
      : undefined;

  async function handleSetSpender(allowed: boolean) {
    if (!validTarget) {
      onFeedback({
        type: "error",
        message: "Insira um endereço válido para configurar Spender.",
      });
      return;
    }

    await executeTx(
      allowed ? "authorizeSpender" : "revokeSpender",
      `Spender ${validTarget.slice(0, 6)}...${validTarget.slice(-4)} ${
        allowed ? "autorizado" : "revogado"
      } no Treasury.`,
      () =>
        writeContractAsync({
          address: treasuryAddress,
          abi: treasuryAbi,
          functionName: "setAuthorizedSpender",
          args: [validTarget, allowed],
          chainId: bsc.id,
        }),
      () => {
        refetchRoles();
      }
    );
  }

  async function handleSetCaller(allowed: boolean) {
    if (!validTarget) {
      onFeedback({
        type: "error",
        message: "Insira um endereço válido para configurar Caller.",
      });
      return;
    }

    await executeTx(
      allowed ? "authorizeCaller" : "revokeCaller",
      `Caller ${validTarget.slice(0, 6)}...${validTarget.slice(-4)} ${
        allowed ? "autorizado" : "revogado"
      } no Treasury.`,
      () =>
        writeContractAsync({
          address: treasuryAddress,
          abi: treasuryAbi,
          functionName: "setAuthorizedCaller",
          args: [validTarget, allowed],
          chainId: bsc.id,
        }),
      () => {
        refetchRoles();
      }
    );
  }

  return (
    <AdminCard
      title="Treasury Access Controls"
      subtitle="Permissões on-chain (Authorized Spenders & Callers)"
      icon={ShieldCheck}
    >
      <div className="space-y-4">
        <div className="bg-black/40 rounded-2xl p-3.5 sm:p-4 font-mono space-y-2 text-[11px] sm:text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-white/50">Authorized Spender:</span>
            <span
              className={`font-bold ${
                isSpender === undefined
                  ? "text-white/50"
                  : isSpender
                  ? "text-emerald-400"
                  : "text-red-400"
              }`}
            >
              {isSpender === undefined
                ? "INSIRA ENDEREÇO"
                : isSpender
                ? "ATIVO"
                : "NÃO AUTORIZADO"}
            </span>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-white/50">Authorized Caller:</span>
            <span
              className={`font-bold ${
                isCaller === undefined
                  ? "text-white/50"
                  : isCaller
                  ? "text-blue-400"
                  : "text-orange-400"
              }`}
            >
              {isCaller === undefined
                ? "INSIRA ENDEREÇO"
                : isCaller
                ? "ATIVO"
                : "NÃO AUTORIZADO"}
            </span>
          </div>
        </div>

        <input
          type="text"
          placeholder="Contrato / Wallet (0x...)"
          value={targetAddress}
          onChange={(e) => setTargetAddress(e.target.value)}
          className="w-full bg-black border border-white/10 focus:border-[#D4AF37]/50 outline-none rounded-2xl px-4 py-3.5 text-white font-mono text-xs"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            disabled={busyAction !== null || !isTreasuryOwner || !validTarget}
            onClick={() => handleSetSpender(true)}
            className="bg-emerald-500 hover:bg-emerald-400 text-black font-black py-3.5 px-3 rounded-2xl text-[11px] sm:text-xs uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            {busyAction === "authorizeSpender"
              ? "A Autorizar..."
              : "Authorize Spender"}
          </button>

          <button
            type="button"
            disabled={busyAction !== null || !isTreasuryOwner || !validTarget}
            onClick={() => handleSetSpender(false)}
            className="bg-red-500 hover:bg-red-400 text-black font-black py-3.5 px-3 rounded-2xl text-[11px] sm:text-xs uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            {busyAction === "revokeSpender"
              ? "A Revogar..."
              : "Revoke Spender"}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <button
            type="button"
            disabled={busyAction !== null || !isTreasuryOwner || !validTarget}
            onClick={() => handleSetCaller(true)}
            className="bg-blue-500 hover:bg-blue-400 text-black font-black py-3.5 px-3 rounded-2xl text-[11px] sm:text-xs uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            {busyAction === "authorizeCaller"
              ? "A Autorizar..."
              : "Authorize Caller"}
          </button>

          <button
            type="button"
            disabled={busyAction !== null || !isTreasuryOwner || !validTarget}
            onClick={() => handleSetCaller(false)}
            className="bg-orange-500 hover:bg-orange-400 text-black font-black py-3.5 px-3 rounded-2xl text-[11px] sm:text-xs uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
          >
            {busyAction === "revokeCaller"
              ? "A Revogar..."
              : "Revoke Caller"}
          </button>
        </div>
      </div>
    </AdminCard>
  );
}