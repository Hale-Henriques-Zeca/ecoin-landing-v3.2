export const TRANSLATION_ACTIONS = {
    TRANSLATE: "translate",
    KEEP: "keep",
    IGNORE: "ignore",
    REPLACE: "replace",
    PROTECT: "protect",
    REGEX: "regex",
    MANUAL: "manual",
    AI: "ai",
    CACHE: "cache",
    GLOSSARY: "glossary",
} as const;

export type TranslationAction =
    (typeof TRANSLATION_ACTIONS)[keyof typeof TRANSLATION_ACTIONS];

export const GlossaryAction = {
    TRANSLATE: TRANSLATION_ACTIONS.TRANSLATE,
    KEEP: TRANSLATION_ACTIONS.KEEP,
    PROTECT: TRANSLATION_ACTIONS.PROTECT,
    IGNORE: TRANSLATION_ACTIONS.IGNORE,
    REPLACE: TRANSLATION_ACTIONS.REPLACE,
} as const;

export type GlossaryAction =
    (typeof GlossaryAction)[keyof typeof GlossaryAction];