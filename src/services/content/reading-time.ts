const WORDS_PER_MINUTE = 200;

/** Minutes needed to read Markdown, at least one. Addresses of links do not count. */
export function readingTime(markdown: string): number {
  const words = markdown.replace(/\]\([^)]*\)/g, ']').match(/[\p{L}\p{N}][\p{L}\p{N}’'.-]*/gu) ?? [];
  return Math.max(1, Math.round(words.length / WORDS_PER_MINUTE));
}
