import { AIProvider } from "../providers/AIProvider";
import { GlossaryService } from "../services/GlossaryService";
import { TranslationCache } from "./TranslationCache";

export interface TranslationPipelineRequest {
    text: string;
    sourceLanguage: string;
    targetLanguage: string;
    useCache?: boolean;
    useGlossary?: boolean;
}

export interface TranslationPipelineResponse {
    translatedText: string;
    cached: boolean;
}

export interface TranslationPipelineDependencies {
    provider: AIProvider;
    glossary: GlossaryService;
    cache: TranslationCache;
}

export class TranslationPipeline {
    private readonly provider: AIProvider;
    private readonly glossary: GlossaryService;
    private readonly cache: TranslationCache;

    constructor({
        provider,
        glossary,
        cache,
    }: TranslationPipelineDependencies) {
        this.provider = provider;
        this.glossary = glossary;
        this.cache = cache;
    }

    async execute({
        text,
        sourceLanguage,
        targetLanguage,
        useCache = true,
        useGlossary = true,
    }: TranslationPipelineRequest): Promise<TranslationPipelineResponse> {
        if (!text.trim()) {
            return { translatedText: text, cached: false };
        }

        const source = sourceLanguage.trim().toLowerCase();
        const target = targetLanguage.trim().toLowerCase();

        if (useCache) {
            const cachedTranslation = await this.cache.get(text, source, target);
            if (cachedTranslation) {
                return {
                    translatedText: cachedTranslation,
                    cached: true,
                };
            }
        }

        const glossaryEntries = useGlossary
            ? await this.glossary.getForTranslation(source, target, text)
            : [];

        if (!this.provider.enabled) {
            throw new Error("EdenKingdom OpenAI Provider está desativado.");
        }

        const result = await this.provider.translate(text, source, target, {
            glossary: glossaryEntries,
        });

        if (useCache && result.translated) {
            await this.cache.set(text, result.translated, source, target);
        }

        return {
            translatedText: result.translated,
            cached: false,
        };
    }
}