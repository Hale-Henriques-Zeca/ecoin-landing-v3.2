import type { Plugin } from "../types/Plugin";
import { CacheManager } from "../cache/CacheManager";
import { createCacheKey } from "../utils/hash";

export interface CachePluginOptions {
  sourceLanguage: string;
  targetLanguage: string;
}

export default class CachePlugin implements Plugin {
  public readonly name = "CachePlugin";
  private cache: CacheManager;

  constructor(cache?: CacheManager) {
    this.cache = cache ?? new CacheManager();
  }

  async beforeTranslate(
    text: string,
    options: CachePluginOptions
  ): Promise<string> {
    const key = createCacheKey(
      "openai",
      options.sourceLanguage,
      options.targetLanguage,
      text
    );
    const cached = await this.cache.get<string>(key);
    return cached ?? text;
  }

  async afterTranslate(
    original: string,
    translated: string,
    options: CachePluginOptions
  ): Promise<string> {
    const key = createCacheKey(
      "openai",
      options.sourceLanguage,
      options.targetLanguage,
      original
    );
    await this.cache.set(key, translated);
    return translated;
  }
}