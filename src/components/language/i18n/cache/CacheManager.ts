// ============================================================================
// EDENKINGDOM AI TRANSLATION FRAMEWORK
// Cache Manager (Unificado Key-Value + Multi-Layer)
// ============================================================================

import { CacheEntry } from "../types/Cache";
import { CacheMemory } from "./CacheMemory";
import { CacheLocalStorage } from "./CacheLocalStorage";
import { CacheSupabase } from "./CacheSupabase";
import { CacheSynchronizer } from "./CacheSynchronizer";

export interface CacheManagerOptions {
    ttl?: number;
    maxEntries?: number;
}

export class CacheManager {
    private memory: CacheMemory;
    private local: CacheLocalStorage;
    private supabase: CacheSupabase;
    private synchronizer: CacheSynchronizer;
    private drivers = new Map<string, any>();
    private defaultDriver = "memory";

    constructor(_options?: CacheManagerOptions) {
        this.memory = new CacheMemory();
        this.local = new CacheLocalStorage();
        this.supabase = new CacheSupabase();
        this.synchronizer = new CacheSynchronizer(
            this.memory,
            this.local,
            this.supabase
        );
    }

    register(name: string, driver: any): void {
        this.drivers.set(name, driver);
    }

    setDefault(name: string): void {
        this.defaultDriver = name;
    }

    getDefaultDriver(): string {
        return this.defaultDriver;
    }

    // ------------------------------------------------------------------------
    // API Key-Value Direta (usada por TranslationCache e CacheService)
    // ------------------------------------------------------------------------

    async get<T = any>(key: string): Promise<T | null> {
        if (this.memory.has(key)) {
            return this.memory.get(key) as unknown as T;
        }

        if (this.local.has(key)) {
            const cached = this.local.get(key);
            if (cached) {
                this.memory.set(key, cached);
                return cached as unknown as T;
            }
        }

        return null;
    }

    async set<T = any>(key: string, value: T): Promise<void> {
        this.memory.set(key, value as unknown as CacheEntry);
        this.local.set(key, value as unknown as CacheEntry);
    }

    async has(key: string): Promise<boolean> {
        return this.memory.has(key) || this.local.has(key);
    }

    async remove(key: string): Promise<void> {
        this.memory.delete(key);
        this.local.delete(key);
    }

    async clear(): Promise<void> {
        this.synchronizer.clearLocal();
    }

    async size(): Promise<number> {
        return this.memory.size();
    }

    async keys(): Promise<string[]> {
        return this.memory.keys();
    }

    // ------------------------------------------------------------------------
    // API Estruturada (Application / Language / Hash)
    // ------------------------------------------------------------------------

    async getEntry(
        application: string,
        language: string,
        hash: string
    ): Promise<CacheEntry | null> {
        if (this.memory.has(hash)) {
            return this.memory.get(hash);
        }

        if (this.local.has(hash)) {
            const cached = this.local.get(hash);
            if (cached) {
                this.memory.set(hash, cached);
                return cached;
            }
        }

        const database = await this.supabase.get(application, language, hash);
        if (database) {
            this.memory.set(hash, database);
            this.local.set(hash, database);
            return database;
        }

        return null;
    }

    async save(entry: CacheEntry): Promise<void> {
        await this.synchronizer.save(entry);
    }

    async update(entry: CacheEntry): Promise<void> {
        await this.synchronizer.refresh(entry);
    }

    async delete(
        application: string,
        language: string,
        hash: string
    ): Promise<void> {
        await this.synchronizer.delete(application, language, hash);
    }

    async exists(
        application: string,
        language: string,
        hash: string
    ): Promise<boolean> {
        const result = await this.getEntry(application, language, hash);
        return result !== null;
    }

    async warmup(
        application: string,
        language: string,
        hashes: string[]
    ): Promise<void> {
        await this.synchronizer.warmup(application, language, hashes);
    }
}