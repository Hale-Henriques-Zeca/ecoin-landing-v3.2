import { PROTECTED_TERMS } from "../constants/protectedTerms";

export class GlossaryValidator {
    static isProtected(term: string): boolean {
        return (PROTECTED_TERMS as readonly string[]).includes(term);
    }

    static findProtectedTerms(text: string): string[] {
        return PROTECTED_TERMS.filter(term => text.includes(term));
    }

    static containsProtectedTerms(text: string): boolean {
        return this.findProtectedTerms(text).length > 0;
    }

    static count(text: string): number {
        return this.findProtectedTerms(text).length;
    }
}