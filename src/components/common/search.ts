/** Lower-case words without accents: "Curaçao’s 2014/55/EU" gives curacao, s, 2014, 55 and eu. */
export const words = (text: string): string[] =>
  text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .match(/[\p{L}\p{N}]+/gu) ?? [];

/** Every word of the query has to be the start of a word in the text, so "gov data" finds "data governance" and "ai" does not find "said". */
export function matches(query: string, text: Iterable<string>): boolean {
  const all = [...text];
  return words(query).every((start) => all.some((word) => word.startsWith(start)));
}
