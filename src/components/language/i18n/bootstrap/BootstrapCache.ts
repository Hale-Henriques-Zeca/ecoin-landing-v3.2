import { CacheManager } from "../cache/CacheManager";
import { CacheMemory } from "../cache/CacheMemory";
import { CacheLocalStorage } from "../cache/CacheLocalStorage";
import { CacheSupabase } from "../cache/CacheSupabase";

export default class BootstrapCache {
    static initialize(config: any) {
        const cache = new CacheManager({
            ttl: config?.cache?.memoryTTL,
            maxEntries: config?.cache?.maxMemoryItems,
        });

        cache.register("memory", new CacheMemory());
        cache.register("local", new CacheLocalStorage());
        cache.register("supabase", new CacheSupabase());

        cache.setDefault(config?.cache?.defaultDriver ?? "memory");

        return cache;
    }
}