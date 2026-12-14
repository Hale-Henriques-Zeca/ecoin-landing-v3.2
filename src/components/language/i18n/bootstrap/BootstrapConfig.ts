import translationConfig from "../config/translation.config";
import cacheConfig from "../config/cache.config";
import openAIConfig from "../config/openai.config";

export interface BootstrapConfiguration {
  translation: typeof translationConfig;
  cache: typeof cacheConfig;
  ai: {
    openai: typeof openAIConfig;
  };
}

export class BootstrapConfig {
  static load(): BootstrapConfiguration {
    return {
      translation: translationConfig,
      cache: cacheConfig,
      ai: {
        openai: openAIConfig,
      },
    };
  }
}

export default BootstrapConfig;