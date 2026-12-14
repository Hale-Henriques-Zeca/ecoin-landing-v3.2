"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useLanguageContext } from "./i18n/context/LanguageProvider";
import { useTranslationContext } from "./i18n/context/TranslationProvider";

const ORIGINAL_TEXT_MAP = new WeakMap<Text, string>();

// Ignora códigos de idioma como "PT", "EN", "FR", "pt-MZ", "en-US"
const LANGUAGE_CODE_REGEX = /^[a-z]{2,3}(-[a-z]{2,4})?$/i;

function shouldSkipNode(node: Text): boolean {
  const parent = node.parentElement;
  if (!parent) return true;

  const tag = parent.tagName;
  if (["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "INPUT", "TEXTAREA"].includes(tag)) {
    return true;
  }

  // Ignora qualquer container marcado para não traduzir
  if (parent.closest("[data-no-translate='true']")) {
    return true;
  }

  const raw = node.nodeValue ?? "";
  const trimmed = raw.trim();

  if (!trimmed || /^[\d\s.,:%$+\-=/()[\]{}•|]+$/.test(trimmed)) {
    return true;
  }

  // Não envia códigos isolados como "PT" ou "EN" para a IA
  if (LANGUAGE_CODE_REGEX.test(trimmed)) {
    return true;
  }

  return false;
}

export default function AutoPageTranslator() {
  const { language } = useLanguageContext();
  const { translate } = useTranslationContext();
  const pathname = usePathname();
  const runningRef = useRef(false);

  useEffect(() => {
    if (typeof document === "undefined") return;

    document.documentElement.lang = language;
    let cancelled = false;

    async function translateDOM() {
      if (runningRef.current) return;
      runningRef.current = true;

      try {
        const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT
        );

        const nodes: Text[] = [];
        let current = walker.nextNode();
        while (current) {
          const textNode = current as Text;
          if (!shouldSkipNode(textNode)) {
            if (!ORIGINAL_TEXT_MAP.has(textNode)) {
              ORIGINAL_TEXT_MAP.set(textNode, textNode.nodeValue ?? "");
            }
            nodes.push(textNode);
          }
          current = walker.nextNode();
        }

        if (language === "pt") {
          for (const node of nodes) {
            const original = ORIGINAL_TEXT_MAP.get(node);
            if (original !== undefined) {
              node.nodeValue = original;
            }
          }
          return;
        }

        for (const node of nodes) {
          if (cancelled) break;
          const original = ORIGINAL_TEXT_MAP.get(node) ?? node.nodeValue ?? "";
          const trimmed = original.trim();
          if (!trimmed) continue;

          const translated = await translate(trimmed, language);
          if (!cancelled && translated) {
            node.nodeValue = original.replace(trimmed, translated);
          }
        }
      } finally {
        runningRef.current = false;
      }
    }

    const timer = setTimeout(translateDOM, 150);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [language, pathname, translate]);

  return null;
}