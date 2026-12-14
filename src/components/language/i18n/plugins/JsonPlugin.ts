import type { Plugin } from "../types/Plugin";

interface JsonToken {
  token: string;
  original: string;
}

export default class JsonPlugin implements Plugin {
  public readonly name = "JsonPlugin";
  private tokens: JsonToken[] = [];

  beforeTranslate(text: string): string {
    this.tokens = [];
    let index = 0;

    return text.replace(/"(.*?)"\s*:/g, (match) => {
      const token = `__JSON_KEY_${index++}__`;
      this.tokens.push({ token, original: match });
      return token;
    });
  }

  afterTranslate(text: string): string {
    let result = text;
    for (const item of this.tokens) {
      result = result.split(item.token).join(item.original);
    }
    return result;
  }

  getTokens(): JsonToken[] {
    return this.tokens;
  }

  clear(): void {
    this.tokens = [];
  }
}