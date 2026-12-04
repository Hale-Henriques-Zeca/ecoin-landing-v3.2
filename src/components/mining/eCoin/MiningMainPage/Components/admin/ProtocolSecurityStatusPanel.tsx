"use client";

import React, { useState } from "react";
import { ShieldCheck, Activity } from "lucide-react";
import { useWriteContract, useReadContracts } from "wagmi";
import { bsc } from "wagmi/chains";
import { isAddress } from "viem";
import {
  treasuryAbi,
  AdminFeedbackState,
  ExecuteTxFn,
} from "@/components/mining/eCoin/MiningMainPage/Components/admin/eCoinProtocol/adminProtocolConfig";
import { AdminCard, AddressPill } from "./AdminSharedUI";

type ProtocolSecurityStatusPanelProps = {
  treasuryAddress?: `0x${string}`;
  ecoinTokenAddress?: `0x${string}`;
  stakingAddress: `0x${string}`;
  gasSaleAddress: `0x${string}`;
  isTreasuryOwner?: boolean;
  busyAction: string | null;
  onFeedback: (fb: AdminFeedbackState) => void;
  executeTx: ExecuteTxFn;
};

export function ProtocolSecurityStatusPanel({
  treasuryAddress,
  ecoinTokenAddress,
  stakingAddress,
  gasSaleAddress,
  isTreasuryOwner = true,
  busyAction,
  onFeedback,
  executeTx,
}: ProtocolSecurityStatusPanelProps) {
  const { writeContractAsync } = useWriteContract();
  const [targetAddress, setTargetAddress] = useState("");

  const validTarget = isAddress(targetAddress.trim())
    ? (targetAddress.trim() as `0x${string}`)
    : undefined;

  const { data: roleStatus, refetch: refetchRoles } = useReadContracts({
    contracts:
      treasuryAddress && validTarget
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
      enabled: Boolean(treasuryAddress && validTarget),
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
    if (!treasuryAddress || !validTarget) {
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
    if (!treasuryAddress || !validTarget) {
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
      title="Segurança & Status do Protocolo"
      subtitle="Permissões do Treasury e endereços on-chain"
      icon={ShieldCheck}
    >
      <div className="space-y-4">
        {treasuryAddress && (
          <>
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
              className="w-full bg-black border border-white/10 focus:border-[#D4AF37]/50 outline-none rounded-2xl px-4 py-3 text-white font-mono text-xs"
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={
                  busyAction !== null || !isTreasuryOwner || !validTarget
                }
                onClick={() => handleSetSpender(true)}
                className="bg-emerald-500 hover:bg-emerald-400 text-black font-black py-3 px-3 rounded-2xl text-[11px] uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
              >
                {busyAction === "authorizeSpender"
                  ? "A Autorizar..."
                  : "Authorize Spender"}
              </button>

              <button
                type="button"
                disabled={
                  busyAction !== null || !isTreasuryOwner || !validTarget
                }
                onClick={() => handleSetSpender(false)}
                className="bg-red-500 hover:bg-red-400 text-black font-black py-3 px-3 rounded-2xl text-[11px] uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
              >
                {busyAction === "revokeSpender"
                  ? "A Revogar..."
                  : "Revoke Spender"}
              </button>

              <button
                type="button"
                disabled={
                  busyAction !== null || !isTreasuryOwner || !validTarget
                }
                onClick={() => handleSetCaller(true)}
                className="bg-blue-500 hover:bg-blue-400 text-black font-black py-3 px-3 rounded-2xl text-[11px] uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
              >
                {busyAction === "authorizeCaller"
                  ? "A Autorizar..."
                  : "Authorize Caller"}
              </button>

              <button
                type="button"
                disabled={
                  busyAction !== null || !isTreasuryOwner || !validTarget
                }
                onClick={() => handleSetCaller(false)}
                className="bg-orange-500 hover:bg-orange-400 text-black font-black py-3 px-3 rounded-2xl text-[11px] uppercase cursor-pointer disabled:opacity-40 whitespace-nowrap"
              >
                {busyAction === "revokeCaller"
                  ? "A Revogar..."
                  : "Revoke Caller"}
              </button>
            </div>
          </>
        )}

        <div className="bg-black/40 rounded-2xl p-3.5 sm:p-4 space-y-2.5 text-[11px] sm:text-xs font-mono">
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-white/50 shrink-0">Token Oficial:</span>
            <AddressPill
              address={ecoinTokenAddress}
              accentClass="text-[#D4AF37]"
            />
          </div>
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-white/50 shrink-0">Treasury Vault:</span>
            <AddressPill
              address={treasuryAddress}
              accentClass="text-emerald-400"
            />
          </div>
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-white/50 shrink-0">Staking Contract:</span>
            <AddressPill
              address={stakingAddress}
              accentClass="text-emerald-400"
            />
          </div>
          <div className="flex items-center justify-between gap-2 min-w-0">
            <span className="text-white/50 shrink-0">ecGas Sale Contract:</span>
            <AddressPill
              address={gasSaleAddress}
              accentClass="text-emerald-400"
            />
          </div>
          <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/5 min-w-0">
            <span className="text-white/50 flex items-center gap-1.5 shrink-0">
              <Activity size={13} className="text-emerald-400 shrink-0" />
              <span>Estado Operacional:</span>
            </span>
            <span className="min-w-0 text-right text-emerald-400 font-bold truncate">
              {busyAction ? `PROCESSANDO (${busyAction})...` : "SINCRONIZADO"}
            </span>
          </div>
        </div>
      </div>
    </AdminCard>
  );
}