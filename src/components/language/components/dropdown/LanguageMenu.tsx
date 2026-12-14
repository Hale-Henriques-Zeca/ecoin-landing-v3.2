"use client";

import React from "react";
import { useLanguage } from "../../i18n/hooks/useLanguage";

export interface LanguageMenuProps {
  className?: string;
  onSelect?: (language: string) => void;
}

export function LanguageMenu({
  className = "",
  onSelect,
}: LanguageMenuProps) {
  const {
    availableLanguages,
    currentLanguage,
    changeLanguage,
  } = useLanguage();

  async function select(code: string) {
    await changeLanguage(code);
    onSelect?.(code);
  }

  return (
    <div
      className={`w-full rounded-xl border border-[#D4AF37]/30 bg-black/90 text-white shadow-lg overflow-hidden backdrop-blur-xl ${className}`}
    >
      {availableLanguages.map((language) => {
        const isSelected = currentLanguage.code === language.code;

        return (
          <button
            key={language.code}
            type="button"
            onClick={() => select(language.code)}
            className={`w-full flex items-center justify-between px-4 py-3 transition hover:bg-[#D4AF37]/10 ${
              isSelected ? "bg-[#D4AF37]/20 text-[#D4AF37]" : ""
            }`}
          >
            <div className="flex items-center gap-3">
              {language.flag.length <= 2 ? (
                <img
                  src={`https://flagcdn.com/w40/${language.flag.toLowerCase()}.png`}
                  alt={language.nativeName}
                  className="w-5 h-3.5 rounded-sm object-cover"
                />
              ) : (
                <span className="text-xl">{language.emoji}</span>
              )}

              <div className="text-left">
                <div className="text-sm font-medium">{language.nativeName}</div>
                <div className="text-xs text-gray-400">{language.locale}</div>
              </div>
            </div>

            {isSelected && <span className="text-[#D4AF37] font-bold">✓</span>}
          </button>
        );
      })}
    </div>
  );
}

export default LanguageMenu;