import { LANGUAGES, type LanguageDefinition } from "../constants/languages";
import type { Language } from "../types/Language";

function mapToLanguage(def: LanguageDefinition): Language {
    return {
        code: def.code,
        locale: def.locale,
        nativeName: def.nativeName,
        englishName: def.englishName,
        flag: def.flag,
        country: def.country,
        direction: def.rtl ? "rtl" : "ltr",
        default: def.default,
        status: def.enabled ? "active" : "inactive",
        order: def.priority,
    };
}

export class LanguageService {
    private static currentLanguage: string =
        LANGUAGES.find(language => language.default)?.code ?? "pt";

    static getCurrentLanguage(): Language {
        const language = this.find(this.currentLanguage);
        return language ?? this.getDefault();
    }

    static getCurrentLanguageCode(): string {
        return this.getCurrentLanguage().code;
    }

    static async setLanguage(code: string): Promise<void> {
        const normalizedCode = code?.trim().toLowerCase();

        if (!normalizedCode) {
            throw new Error("Language code is required.");
        }

        const language = this.find(normalizedCode);

        if (!language) {
            throw new Error(`Unsupported language: ${normalizedCode}`);
        }

        this.currentLanguage = language.code;

        if (typeof window !== "undefined") {
            window.localStorage.setItem("edenkingdom-language", language.code);
        }
    }

    static getAvailableLanguages(): Language[] {
        return LANGUAGES.map(mapToLanguage);
    }

    static find(code: string): Language | undefined {
        const found = LANGUAGES.find(
            language => language.code.toLowerCase() === code?.trim().toLowerCase()
        );
        return found ? mapToLanguage(found) : undefined;
    }

    static exists(code: string): boolean {
        return this.find(code) !== undefined;
    }

    static getDefault(): Language {
        const language = LANGUAGES.find(item => item.default);

        if (!language) {
            throw new Error("No default language is configured.");
        }

        return mapToLanguage(language);
    }

    static initialize(): Language {
        if (typeof window !== "undefined") {
            const savedLanguage = window.localStorage.getItem("edenkingdom-language");

            if (savedLanguage && this.exists(savedLanguage)) {
                this.currentLanguage = savedLanguage;
            }
        }

        return this.getCurrentLanguage();
    }

    static async reset(): Promise<void> {
        const defaultLanguage = this.getDefault();
        this.currentLanguage = defaultLanguage.code;

        if (typeof window !== "undefined") {
            window.localStorage.removeItem("edenkingdom-language");
        }
    }

    static async detectLanguage(_text: string): Promise<string> {
        throw new Error(
            "Automatic text detection is not implemented yet. " +
            "A dedicated backend language detection endpoint is required."
        );
    }

    getCurrent(): string {
        return LanguageService.getCurrentLanguageCode();
    }

    setCurrent(language: string): void {
        const normalized = language?.trim().toLowerCase();

        if (!LanguageService.exists(normalized)) {
            throw new Error(`Unsupported language: ${normalized}`);
        }

        LanguageService.setLanguage(normalized).catch(error => {
            console.error("[LanguageService] Failed to save language:", error);
        });
    }

    getLanguages(): Language[] {
        return LanguageService.getAvailableLanguages();
    }

    find(code: string): Language | undefined {
        return LanguageService.find(code);
    }

    exists(code: string): boolean {
        return LanguageService.exists(code);
    }

    getDefault(): Language {
        return LanguageService.getDefault();
    }
}

export default LanguageService;