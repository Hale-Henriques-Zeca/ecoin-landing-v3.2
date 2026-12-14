import type { Plugin } from "../types/Plugin";

interface PlaceholderMap {
  token: string;
  value: string;
}

export default class PlaceholderPlugin implements Plugin {
  public readonly name = "PlaceholderPlugin";
  private placeholders: PlaceholderMap[] = [];

  beforeTranslate(text: string): string {
    this.placeholders = [];
    let index = 0;

    return text.replace(/\{[^}]+\}|\$\{[^}]+\}|%\w|:\w+/g, (match) => {
      const token = `__PLACEHOLDER_${index++}__`;
      this.placeholders.push({ token, value: match });
      return token;
    });
  }

  afterTranslate(translated: string): string {
    let result = translated;
    for (const item of this.placeholders) {
      result = result.split(item.token).join(item.value);
    }
    return result;
  }

  getPlaceholders() {
    return this.placeholders;
  }

  clear(): void {
    this.placeholders = [];
  }
}