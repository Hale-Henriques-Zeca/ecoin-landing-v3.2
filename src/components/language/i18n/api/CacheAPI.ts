import { CacheService } from "../services/CacheService";

export default class CacheAPI {
    private static readonly service = new CacheService();

    static async get<T = unknown>(key: string): Promise<T | null> {
        return this.service.get<T>(key);
    }

    static async set<T = unknown>(key: string, value: T): Promise<void> {
        await this.service.set(key, value);
    }

    static async remove(key: string): Promise<void> {
        await this.service.remove(key);
    }

    static async clear(): Promise<void> {
        await this.service.clear();
    }

    static async has(key: string): Promise<boolean> {
        return this.service.has(key);
    }

    static async statistics() {
        return this.service.stats();
    }
}