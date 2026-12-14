import type { Plugin } from "../types/Plugin";

interface MarkdownToken {
  token: string;
  original: string;
}

export default class MarkdownPlugin implements Plugin {
  public readonly name = "MarkdownPlugin";
  private tokens: MarkdownToken[] = [];

  beforeTranslate(text: string): string {
    this.tokens = [];
    let index = 0;

    const patterns = [
      /```[\s\S]*?```/g,
      /`[^`\n]+`/g,
      /\[[^\]]+\]\([^)]+\)/g,
      /!\[[^\]]*\]\([^)]+\)/g,
      /^#{1,6}\s.+$/gm,
      /^\s*[-*+]\s.+$/gm,
      /^\s*\d+\.\s.+$/gm,
      /^\>\s.+$/gm,
      /\*\*[^*]+\*\*/g,
      /\*[^*]+\*/g,
      /~~[^~]+~~/g,
      /^---$/gm,
    ];

    let protectedText = text;

    for (const pattern of patterns) {
      protectedText = protectedText.replace(pattern, (match) => {
        const token = `__MARKDOWN_${index++}__`;
        this.tokens.push({ token, original: match });
        return token;
      });
    }

    return protectedText;
  }

  afterTranslate(text: string): string {
    let result = text;
    for (const item of this.tokens) {
      result = result.split(item.token).join(item.original);
    }
    return result;
  }

  getTokens(): MarkdownToken[] {
    return this.tokens;
  }

  clear(): void {
    this.tokens = [];
  }
}