import type { Plugin } from "../types/Plugin";

interface HtmlToken {
  token: string;
  original: string;
}

export default class HtmlPlugin implements Plugin {
  public readonly name = "HtmlPlugin";
  private tokens: HtmlToken[] = [];

  beforeTranslate(text: string): string {
    this.tokens = [];
    let index = 0;

    return text.replace(/<[^>]+>/g, (match) => {
      const token = `__HTML_TAG_${index++}__`;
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

  getTokens(): HtmlToken[] {
    return this.tokens;
  }

  clear(): void {
    this.tokens = [];
  }
}