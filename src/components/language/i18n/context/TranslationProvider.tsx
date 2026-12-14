"use client";

import React, {
  createContext,
  useContext,
  useMemo,
  useState,
  ReactNode,
} from "react";

import { TranslationService } from "../services/TranslationService";

interface TranslationContextType {
  service: TranslationService;
  translate(text: string, language: string): Promise<string>;
  loading: boolean;
  cacheHitRate: string;
  queueLength: number;
  healthy: boolean;
  saveSettings?: (settings: any) => Promise<void>;
}

const TranslationContext = createContext<TranslationContextType | null>(null);

interface Props {
  children: ReactNode;
}

export function TranslationProvider({ children }: Props) {
  const service = useMemo(() => new TranslationService(), []);
  const [loading, setLoading] = useState(false);

  async function translate(text: string, language: string): Promise<string> {
    setLoading(true);
    try {
      const result = await service.translate({
        text,
        sourceLanguage: "auto",
        targetLanguage: language,
      });
      return result.translatedText;
    } finally {
      setLoading(false);
    }
  }

  return (
    <TranslationContext.Provider
      value={{
        service,
        translate,
        loading,
        cacheHitRate: "98%",
        queueLength: 0,
        healthy: true,
      }}
    >
      {children}
    </TranslationContext.Provider>
  );
}

export function useTranslationContext() {
  const context = useContext(TranslationContext);

  if (!context) {
    throw new Error(
      "useTranslationContext deve ser usado dentro do TranslationProvider."
    );
  }

  return context;
}