// src/components/language/i18n/utils/placeholders.ts
export interface Placeholder {
    id: string;
    original: string;
}

const PLACEHOLDER_PATTERNS = [
    /\{\{.*?\}\}/g,
    /\{.*?\}/g,
    /%\w/g,
    /\$\{.*?\}/g,
    /\[\[.*?\]\]/g
];

export function extractPlaceholders(text: string): string[] {
    const result: string[] = [];

    PLACEHOLDER_PATTERNS.forEach(pattern => {
        const matches = text.match(pattern);
        if (matches) {
            result.push(...matches);
        }
    });

    return [...new Set(result)];
}

export function protectPlaceholders(text: string) {
    const placeholders = extractPlaceholders(text);
    let protectedText = text;
    const map = new Map<string, string>();

    placeholders.forEach((placeholder, index) => {
        const token = `__PLACEHOLDER_${index}__`;
        map.set(token, placeholder);
        protectedText = protectedText.split(placeholder).join(token);
    });

    return { text: protectedText, map };
}

export function restorePlaceholders(text: string, map: Map<string, string>) {
    let result = text;
    map.forEach((original, token) => {
        result = result.split(token).join(original);
    });
    return result;
}

export function hasPlaceholders(text: string): boolean {
    return extractPlaceholders(text).length > 0;
}

export function countPlaceholders(text: string): number {
    return extractPlaceholders(text).length;
}

export function uniquePlaceholders(text: string): string[] {
    return [...new Set(extractPlaceholders(text))];
}