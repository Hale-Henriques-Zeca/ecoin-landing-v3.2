import eventBus from "../events/EventBus";

export default class BootstrapEvents {
    static initialize() {
        eventBus.on("language-changed", () => {});
        eventBus.on("translation-created", () => {});
        eventBus.on("translation-updated", () => {});
        eventBus.on("translation-deleted", () => {});
        eventBus.on("cache-updated", () => {});

        return eventBus;
    }
}