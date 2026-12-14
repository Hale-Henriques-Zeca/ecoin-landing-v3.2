import { MemoryStorage } from "../storage/MemoryStorage";
import { SessionStorage } from "../storage/SessionStorage";
import { IndexedDBStorage } from "../storage/IndexedDBStorage";

export default class BootstrapStorage {
    static initialize(config: any) {
        const storage: Record<string, any> = {
            memory: new MemoryStorage(),
            session: new SessionStorage(),
            indexedDB: new IndexedDBStorage(),
        };

        return {
            ...storage,
            default: storage[config?.cache?.storageDriver ?? "memory"],
        };
    }
}