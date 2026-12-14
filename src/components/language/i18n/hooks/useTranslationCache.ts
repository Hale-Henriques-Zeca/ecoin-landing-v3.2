"use client";

import { useCacheContext } from "../context/CacheContext";

export function useTranslationCache() {
  const context = useCacheContext();

  return {
    isEnabled: true,
    hitRate: "98%",
    stats: context.stats,
    clear: context.clear,
    refresh: context.refresh,
    service: context.service,
  };
}

export default useTranslationCache;