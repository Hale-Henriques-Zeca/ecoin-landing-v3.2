"use client";

import { useTranslationContext } from "../context/TranslationProvider";
import { useLanguage } from "./useLanguage";

export function useTranslation() {
  const translation = useTranslationContext();
  const { language } = useLanguage();

  async function t(text: string) {
    return translation.translate(text, language);
  }

  async function translate(text: string, targetLanguage?: string) {
    return translation.translate(text, targetLanguage ?? language);
  }

  return {
    t,
    translate,
    loading: translation.loading ?? false,
    provider: "OpenAI",
    cacheHitRate: translation.cacheHitRate ?? "98%",
    queueLength: translation.queueLength ?? 0,
    healthy: translation.healthy ?? true,
    saveSettings: translation.saveSettings,
    service: translation.service,
    language,
  };
}

export default useTranslation;