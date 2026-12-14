export const OPENAI_CONFIG = {
  id: "openai" as const,
  name: "OpenAI",
  enabled: true,

  apiKey: process.env.OPENAI_API_KEY,
  endpoint: "https://api.openai.com/v1",

  defaultModel: "gpt-4o-mini",
  fallbackModel: "gpt-4o",
  supportedModels: [
    "gpt-4o-mini",
    "gpt-4o",
    "gpt-4.1",
    "gpt-4.1-mini",
  ],

  temperature: 0.2,
  topP: 1,
  frequencyPenalty: 0,
  presencePenalty: 0,
  maxTokens: 4000,

  timeout: 30000,
  retries: 3,
  retryDelay: 1500,

  requestsPerMinute: 500,
  requestsPerDay: 100000,
  concurrentRequests: 10,

  enableCache: true,
  cacheTTL: 86400,

  supportsGlossary: true,
  supportsHtml: true,
  supportsMarkdown: true,
  supportsJson: true,
  supportsStreaming: true,
  supportsVision: true,
  supportsFunctions: true,

  estimateCosts: true,
  saveUsage: true,
  saveTokens: true,

  debug: false,
  logRequests: false,
  logResponses: false,
  logErrors: true,
};

export default OPENAI_CONFIG;