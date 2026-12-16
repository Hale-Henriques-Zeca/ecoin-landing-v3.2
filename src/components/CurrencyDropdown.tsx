"use client";

import { useMemo, useState } from "react";
import { currencies } from "@/data/currencies";

interface Props {
  value: string;
  onChange: (v: string) => void;
}

const CRYPTO_CODES = ["BTC", "ETH", "BNB", "USDT", "E-COIN"];

export default function CurrencyDropdown({ value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [selectedFlag, setSelectedFlag] = useState<string | null>(null);

  // Conta automaticamente o total real de países/territórios (exclui as criptos)
  const totalCountries = useMemo(
    () => currencies.filter((c) => !CRYPTO_CODES.includes(c.code)).length,
    []
  );

  const filtered = currencies.filter(
    (c) =>
      c.code.toLowerCase().includes(search.toLowerCase()) ||
      c.name.toLowerCase().includes(search.toLowerCase())
  );

  const selected =
    currencies.find((c) => c.code === value && c.flag === selectedFlag) ||
    currencies.find((c) => c.code === value);

  return (
    <div className="relative w-52">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full h-12 flex items-center justify-between bg-[#0b1726] border border-slate-700/80 rounded-xl px-3.5 text-sm font-bold text-white hover:border-emerald-500 transition-colors"
      >
        <span className="flex gap-2 items-center">
          <img
            src={selected?.flag}
            alt={selected?.code}
            className="w-5 h-4 rounded-sm object-cover"
          />
          <span>{selected?.code}</span>
        </span>

        <span className="flex items-center gap-1.5">
          <span className="text-[10px] font-black px-1.5 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            {totalCountries} Países
          </span>
          <span className="text-emerald-400 text-xs">▼</span>
        </span>
      </button>

      {open && (
        <div className="absolute top-14 left-0 w-76 sm:w-80 bg-[#07111e] border border-slate-700/90 rounded-2xl shadow-2xl z-50 overflow-hidden">
          <div className="px-3.5 py-2 bg-[#040b14] border-b border-slate-800/80 flex items-center justify-between">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">
              Cobertura Global
            </span>
            <span className="text-[10px] font-black text-emerald-400">
              🌍 {totalCountries} Países & Territórios
            </span>
          </div>

          <input
            type="text"
            placeholder={`Pesquisar entre ${totalCountries} países...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full px-3.5 py-2.5 text-xs bg-[#0b1726] border-b border-slate-800 outline-none text-white placeholder:text-slate-500 focus:border-emerald-500"
          />

          <div className="max-h-64 overflow-y-auto divide-y divide-slate-800/40">
            {filtered.map((c, idx) => (
              <button
                type="button"
                key={`${c.code}-${c.name}-${idx}`}
                onClick={() => {
                  setSelectedFlag(c.flag);
                  onChange(c.code);
                  setOpen(false);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-left text-xs hover:bg-emerald-500/10 transition-colors"
              >
                <img
                  src={c.flag}
                  alt={c.name}
                  className="w-5 h-4 rounded-sm object-cover shrink-0"
                />

                <div className="flex flex-col min-w-0">
                  <span className="text-white font-bold">{c.code}</span>
                  <span className="text-slate-400 text-[11px] truncate">
                    {c.name}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}