export function restoreMarkdown(text: string, map: Map<string, string>): string {
    let result = text;
    map.forEach((value, key) => {
        result = result.split(key).join(value);
    });
    return result;
}