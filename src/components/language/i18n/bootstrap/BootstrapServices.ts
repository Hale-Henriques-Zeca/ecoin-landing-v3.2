import { TranslationService } from "../services/TranslationService";
import { LanguageService } from "../services/LanguageService";
import { CacheService } from "../services/CacheService";
import { GlossaryService } from "../services/GlossaryService";
import { GlossaryRepository } from "../repository/GlossaryRepository";
import { MemoryStorage } from "../storage/MemoryStorage";
import type { GlossaryTerm } from "../types/Glossary";

export default class BootstrapServices {
    static initialize(context: any) {
        const language = new LanguageService();
        const translation = new TranslationService();
        const cache = new CacheService();

        const glossaryStorage = new MemoryStorage<GlossaryTerm>();
        const glossaryRepository = new GlossaryRepository(glossaryStorage);
        const glossary = new GlossaryService(glossaryRepository);

        return {
            language,
            translation,
            cache,
            glossary,
            context,
        };
    }
}