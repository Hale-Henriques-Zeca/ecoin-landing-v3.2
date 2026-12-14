import type { Plugin } from "../types/Plugin";
import { GlossaryService } from "../services/GlossaryService";
import { GlossaryRepository } from "../repository/GlossaryRepository";
import { MemoryStorage } from "../storage/MemoryStorage";
import type { GlossaryTerm } from "../types/Glossary";

export default class GlossaryPlugin implements Plugin {
  public readonly name = "GlossaryPlugin";
  private glossary: GlossaryService;
  private loaded = false;

  constructor(glossary?: GlossaryService) {
    if (glossary) {
      this.glossary = glossary;
    } else {
      const storage = new MemoryStorage<GlossaryTerm>();
      const repository = new GlossaryRepository(storage);
      this.glossary = new GlossaryService(repository);
    }
  }

  async beforeTranslate(text: string): Promise<string> {
    if (!this.loaded) {
      await this.glossary.load();
      this.loaded = true;
    }

    let result = this.glossary.protect(text);
    result = this.glossary.replace(result);
    return result;
  }

  async afterTranslate(text: string): Promise<string> {
    if (!this.loaded) return text;
    return this.glossary.unprotect(text);
  }
}