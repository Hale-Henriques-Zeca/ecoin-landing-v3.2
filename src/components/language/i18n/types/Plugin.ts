export interface PluginContext {
    sourceLanguage?: string;
    targetLanguage?: string;
    provider?: string;
    metadata?: Record<string, unknown>;
}

export interface Plugin {
    readonly name: string;
    beforeTranslate?(text: string, options?: any): Promise<string> | string;
    afterTranslate?(...args: any[]): Promise<string> | string;
    clear?(): void;
}