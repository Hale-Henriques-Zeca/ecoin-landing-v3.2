import { GlossaryService } from "../services/GlossaryService";
import { GlossaryRepository } from "../repository/GlossaryRepository";
import { MemoryStorage } from "../storage/MemoryStorage";
import type { GlossaryTerm } from "../types/Glossary";

export default class GlossaryAPI {
    private static readonly storage = new MemoryStorage<GlossaryTerm>();
    private static readonly repository = new GlossaryRepository(GlossaryAPI.storage);
    private static readonly service = new GlossaryService(GlossaryAPI.repository);
    private static initialized = false;

    private static async ensureReady(): Promise<GlossaryService> {
        if (!this.initialized) {
            await this.service.load();
            this.initialized = true;
        }
        return this.service;
    }

    static async find(term: string): Promise<GlossaryTerm | undefined> {
        const svc = await this.ensureReady();
        return svc.find(term);
    }

    static async match(text: string): Promise<GlossaryTerm[]> {
        const svc = await this.ensureReady();
        return svc.match(text);
    }

    static async replace(text: string): Promise<string> {
        const svc = await this.ensureReady();
        return svc.replace(text);
    }

    static async add(term: GlossaryTerm): Promise<void> {
        await this.repository.save(term);
        await this.reload();
    }

    static async remove(key: string): Promise<void> {
        await this.repository.remove(key);
        await this.reload();
    }

    static async list(): Promise<GlossaryTerm[]> {
        const svc = await this.ensureReady();
        return svc.getAll();
    }

    static async reload(): Promise<void> {
        await this.service.reload();
        this.initialized = true;
    }
}