import { CacheManager } from "../cache/CacheManager";

export class CacheService {
    private readonly cache = new CacheManager();

    async get<T = any>(key: string): Promise<T | null> {
        return this.cache.get<T>(key);
    }

    async set<T = any>(key: string, value: T): Promise<void> {
        await this.cache.set(key, value);
    }

    async remove(key: string): Promise<void> {
        await this.cache.remove(key);
    }

    async clear(): Promise<void> {
        await this.cache.clear();
    }

    async has(key: string): Promise<boolean> {
        return this.cache.has(key);
    }

    async refresh<T = any>(key: string, value: T): Promise<void> {
        await this.cache.remove(key);
        await this.cache.set(key, value);
    }

    async stats() {
        return {
            size: await this.cache.size(),
            keys: await this.cache.keys(),
        };
    }
}