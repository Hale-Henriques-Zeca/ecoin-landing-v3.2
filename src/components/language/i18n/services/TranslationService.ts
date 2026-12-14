import { TranslationEngine } from "../engine/TranslationEngine";
import type { TranslationRequest } from "../types/TranslationRequest";
import type { TranslationResult } from "../types/TranslationResult";

const MAX_BATCH_CONCURRENCY = 4;

export class TranslationService {
    private readonly engine = new TranslationEngine();

    async initialize(): Promise<void> {
        await this.engine.initialize();
    }

    async translate(request: TranslationRequest): Promise<TranslationResult> {
        if (!request || typeof request.text !== "string") {
            throw new Error("Invalid translation request.");
        }

        if (!request.targetLanguage?.trim()) {
            throw new Error("Target language is required.");
        }

        const startTime = Date.now();
        const sourceLanguage = request.sourceLanguage?.trim() || "auto";
        const targetLanguage = request.targetLanguage.trim().toLowerCase();

        const translatedText = request.text.trim()
            ? await this.engine.translate(
                  request.text,
                  targetLanguage,
                  sourceLanguage
              )
            : request.text;

        const duration = Date.now() - startTime;

        return {
            originalText: request.text,
            translatedText,
            sourceLanguage,
            targetLanguage,
            provider: "openai",
            model: undefined,
            cached: false,
            glossaryApplied: true,
            duration,
            tokens: undefined,
            cost: undefined,
            createdAt: new Date(),
        };
    }

    async translateHtml(html: string, target: string): Promise<string> {
        const result = await this.translate({
            text: html,
            sourceLanguage: "auto",
            targetLanguage: target,
        });
        return result.translatedText;
    }

    async translateMarkdown(markdown: string, target: string): Promise<string> {
        const result = await this.translate({
            text: markdown,
            sourceLanguage: "auto",
            targetLanguage: target,
        });
        return result.translatedText;
    }

    async translateJson<T>(object: T, target: string): Promise<T> {
        const json = JSON.stringify(object);
        if (json === undefined) {
            throw new Error("The supplied value cannot be serialized to JSON.");
        }

        const result = await this.translate({
            text: json,
            sourceLanguage: "auto",
            targetLanguage: target,
        });

        try {
            return JSON.parse(result.translatedText) as T;
        } catch {
            throw new Error("Translation returned invalid JSON.");
        }
    }

    async preview(request: TranslationRequest): Promise<TranslationResult> {
        return this.translate(request);
    }

    async batchTranslate(
        requests: TranslationRequest[]
    ): Promise<TranslationResult[]> {
        if (!Array.isArray(requests)) {
            throw new Error("Requests must be an array.");
        }
        if (requests.length === 0) return [];

        const results: TranslationResult[] = new Array(requests.length);
        let nextIndex = 0;

        const worker = async (): Promise<void> => {
            while (true) {
                const index = nextIndex++;
                if (index >= requests.length) return;
                results[index] = await this.translate(requests[index]);
            }
        };

        const workers = Array.from(
            { length: Math.min(MAX_BATCH_CONCURRENCY, requests.length) },
            () => worker()
        );

        await Promise.all(workers);
        return results;
    }

    async translateMany(texts: string[], language: string): Promise<string[]> {
        return this.engine.translateMany(texts, language);
    }

    async warmup(texts: string[], language: string): Promise<void> {
        await this.engine.warmup(texts, language);
    }

    async clearCache(): Promise<void> {
        await this.engine.clearCache();
    }

    setTargetLanguage(language: string): void {
        this.engine.setTargetLanguage(language);
    }

    getTargetLanguage(): string {
        return this.engine.getTargetLanguage();
    }

    async enqueue(
        text: string,
        targetLanguage?: string,
        priority = 0
    ): Promise<void> {
        await this.engine.enqueue(
            text,
            targetLanguage ?? this.engine.getTargetLanguage(),
            priority
        );
    }

    async processQueue(): Promise<void> {
        await this.engine.processQueue();
    }

    async shutdown(): Promise<void> {
        await this.engine.shutdown();
    }
}

export default TranslationService;