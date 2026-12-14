"use client";

import { useMemo } from "react";
import { GlossaryService } from "../services/GlossaryService";
import { GlossaryRepository } from "../repository/GlossaryRepository";
import { MemoryStorage } from "../storage/MemoryStorage";
import type { GlossaryTerm } from "../types/Glossary";

export function useGlossary() {
  const glossary = useMemo(() => {
    const storage = new MemoryStorage<GlossaryTerm>();
    const repository = new GlossaryRepository(storage);
    return new GlossaryService(repository);
  }, []);

  async function load() {
    await glossary.load();
  }

  async function reload() {
    await glossary.reload();
  }

  function getAll() {
    return glossary.getAll();
  }

  function find(term: string) {
    return glossary.find(term);
  }

  function exists(term: string) {
    return glossary.has(term);
  }

  function isProtected(term: string) {
    return glossary.isProtected(term);
  }

  function protect(text: string, sourceLanguage?: string, targetLanguage?: string) {
    return glossary.protect(text, sourceLanguage, targetLanguage);
  }

  function replace(text: string, sourceLanguage?: string, targetLanguage?: string) {
    return glossary.replace(text, sourceLanguage, targetLanguage);
  }

  function match(text: string, sourceLanguage?: string, targetLanguage?: string) {
    return glossary.match(text, sourceLanguage, targetLanguage);
  }

  return {
    isEnabled: true,
    load,
    reload,
    getAll,
    find,
    exists,
    isProtected,
    protect,
    replace,
    match,
    service: glossary,
  };
}

export default useGlossary;