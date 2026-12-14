import TranslationAPI from "./TranslationAPI";
import LanguageAPI from "./LanguageAPI";
import CacheAPI from "./CacheAPI";
import GlossaryAPI from "./GlossaryAPI";

export { TranslationAPI, LanguageAPI, CacheAPI, GlossaryAPI };
export { default as FrameworkAPI } from "./FrameworkAPI";

export const translate = TranslationAPI.translate.bind(TranslationAPI);
export const translateHtml = TranslationAPI.translateHtml.bind(TranslationAPI);
export const translateMarkdown = TranslationAPI.translateMarkdown.bind(TranslationAPI);
export const translateJson = TranslationAPI.translateJson.bind(TranslationAPI);
export const batchTranslate = TranslationAPI.batchTranslate.bind(TranslationAPI);
export const preview = TranslationAPI.preview.bind(TranslationAPI);

export const getLanguage = LanguageAPI.getLanguage;
export const setLanguage = LanguageAPI.setLanguage;
export const detectLanguage = LanguageAPI.detectLanguage;
export const availableLanguages = LanguageAPI.availableLanguages;
export const resetLanguage = LanguageAPI.resetLanguage;

export const cacheGet = CacheAPI.get.bind(CacheAPI);
export const cacheSet = CacheAPI.set.bind(CacheAPI);
export const cacheRemove = CacheAPI.remove.bind(CacheAPI);
export const clearCache = CacheAPI.clear.bind(CacheAPI);
export const cacheStatistics = CacheAPI.statistics.bind(CacheAPI);

export const glossaryFind = GlossaryAPI.find.bind(GlossaryAPI);
export const glossaryMatch = GlossaryAPI.match.bind(GlossaryAPI);
export const glossaryReplace = GlossaryAPI.replace.bind(GlossaryAPI);
export const glossaryAdd = GlossaryAPI.add.bind(GlossaryAPI);
export const glossaryRemove = GlossaryAPI.remove.bind(GlossaryAPI);
export const glossaryList = GlossaryAPI.list.bind(GlossaryAPI);
export const glossaryReload = GlossaryAPI.reload.bind(GlossaryAPI);