import TranslationAPI from "./TranslationAPI";
import LanguageAPI from "./LanguageAPI";
import CacheAPI from "./CacheAPI";
import GlossaryAPI from "./GlossaryAPI";

export default class FrameworkAPI {
    static readonly translation = TranslationAPI;
    static readonly language = LanguageAPI;
    static readonly cache = CacheAPI;
    static readonly glossary = GlossaryAPI;

    static translate = TranslationAPI.translate;
    static translateHtml = TranslationAPI.translateHtml;
    static translateMarkdown = TranslationAPI.translateMarkdown;
    static translateJson = TranslationAPI.translateJson;
    static batchTranslate = TranslationAPI.batchTranslate;
    static preview = TranslationAPI.preview;

    static getLanguage = LanguageAPI.getLanguage;
    static setLanguage = LanguageAPI.setLanguage;
    static detectLanguage = LanguageAPI.detectLanguage;
    static availableLanguages = LanguageAPI.availableLanguages;
    static resetLanguage = LanguageAPI.resetLanguage;

    static cacheGet = CacheAPI.get;
    static cacheSet = CacheAPI.set;
    static cacheRemove = CacheAPI.remove;
    static clearCache = CacheAPI.clear;
    static cacheStatistics = CacheAPI.statistics;

    static glossaryFind = GlossaryAPI.find;
    static glossaryMatch = GlossaryAPI.match;
    static glossaryReplace = GlossaryAPI.replace;
    static glossaryAdd = GlossaryAPI.add;
    static glossaryRemove = GlossaryAPI.remove;
    static glossaryList = GlossaryAPI.list;
    static glossaryReload = GlossaryAPI.reload;
}