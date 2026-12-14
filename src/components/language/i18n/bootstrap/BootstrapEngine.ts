import { TranslationEngine } from "../engine/TranslationEngine";
import { TranslationQueue } from "../engine/TranslationQueue";
import { TranslationRenderer } from "../engine/TranslationRenderer";
import { TranslationOptimizer } from "../engine/TranslationOptimizer";

export default class BootstrapEngine {
    static initialize(_context: any) {
        const queue = new TranslationQueue();
        const renderer = new TranslationRenderer();
        const optimizer = new TranslationOptimizer();
        const engine = new TranslationEngine();

        return {
            engine,
            queue,
            renderer,
            optimizer,
        };
    }
}