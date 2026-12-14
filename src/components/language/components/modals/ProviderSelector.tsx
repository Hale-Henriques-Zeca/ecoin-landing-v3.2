"use client";

import React from "react";
import {
  Cpu,
  CheckCircle,
  Zap,
  ShieldCheck,
  Check,
  X,
  Sparkles,
  BookOpen,
} from "lucide-react";
import { OPENAI_CONFIG } from "../../i18n/config/openai.config";

export interface ProviderSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

export default function ProviderSelector({
  isOpen,
  onClose,
  className = "",
}: ProviderSelectorProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      <div
        className={`relative w-full max-w-xl bg-black/95 border border-[#D4AF37]/80 rounded-3xl p-6 md:p-8 shadow-2xl text-white backdrop-blur-2xl border-t-2 border-t-[#D4AF37] overflow-hidden ${className}`}
      >
        <div className="absolute -bottom-24 -left-24 w-60 h-60 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />

        {/* CABEÇALHO */}
        <div className="flex items-center justify-between pb-4 border-b border-[#D4AF37]/20 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37]">
              <Cpu size={22} />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold tracking-wide text-white flex items-center gap-2">
                Motor de IA Oficial
                <Sparkles size={16} className="text-[#D4AF37]" />
              </h2>
              <p className="text-xs text-gray-400">
                Arquitetura dedicada OpenAI + Glossário Privado Supabase
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white hover:bg-[#D4AF37]/10 rounded-full transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* CARD ÚNICO OPENAI */}
        <div className="relative flex flex-col justify-between p-5 rounded-2xl border bg-[#D4AF37]/10 border-[#D4AF37] shadow-xl ring-1 ring-[#D4AF37]/50">
          <div>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-bold text-base text-white">
                  {OPENAI_CONFIG.name}
                </span>
                <span className="bg-[#D4AF37] text-black text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                  Exclusivo
                </span>
              </div>

              <span className="flex items-center gap-1 text-[10px] text-green-400 bg-green-950/60 border border-green-800/40 px-2.5 py-0.5 rounded-full">
                <CheckCircle size={10} /> Operacional
              </span>
            </div>

            <p className="text-xs text-gray-300 mb-4">
              Motor oficial de tradução neural do ecossistema EdenKingDom com preservação de placeholders, HTML, Markdown e terminologia protegida.
            </p>

            <div className="grid grid-cols-2 gap-2.5 p-3 bg-black/60 border border-gray-800/80 rounded-xl text-xs text-gray-300 mb-4">
              <div className="flex items-center gap-1.5">
                <Zap size={13} className="text-[#D4AF37]" />
                <span>
                  Modelo: <strong>{OPENAI_CONFIG.defaultModel}</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <BookOpen size={13} className="text-blue-400" />
                <span>
                  Glossário: <strong>Supabase RLS</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <ShieldCheck size={13} className="text-green-400" />
                <span>
                  API Key: <strong>Server-Only</strong>
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <Cpu size={13} className="text-purple-400" />
                <span>
                  ID: <strong>{OPENAI_CONFIG.id}</strong>
                </span>
              </div>
            </div>
          </div>

          <div className="w-full py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 bg-[#D4AF37]/20 border border-[#D4AF37] text-[#D4AF37]">
            <Check size={14} /> Provedor Principal Ativo
          </div>
        </div>

        {/* FOOTER */}
        <div className="mt-6 pt-4 border-t border-[#D4AF37]/20 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <span>Single-Provider Architecture</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="bg-[#D4AF37] hover:bg-[#b5922f] text-black font-bold px-5 py-2.5 rounded-full text-xs transition shadow-lg"
          >
            Concluído
          </button>
        </div>
      </div>
    </div>
  );
}