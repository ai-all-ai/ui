/** What can be found. The title counts most, then `keys` (words people type that the page does not say), then the text. */
export interface SearchEntry {
  title: string;
  text?: string;
  keys?: string;
}

export interface SearchOptions {
  /** Small words that do not have to be in an entry, such as "the". `smallWords` has lists for some languages. */
  skip?: readonly string[];
  /** The most results to return. */
  limit?: number;
}

export const smallWords: Record<string, readonly string[]> = {
  de: 'der die das den dem ein eine und oder in im am an auf für mit von zu'.split(' '),
  en: 'a an the and or in on at of for to with my'.split(' '),
  es: 'a de del la el los las un una y o en para por con me mi'.split(' '),
  fr: 'le la les l un une des du de d et ou en au aux pour par avec'.split(' '),
  it: 'il lo la i gli le un una e o in di del della per con'.split(' '),
  pt: 'a o as os um uma e ou em de do da dos das para por com'.split(' '),
  ru: 'и или в во на с со по к у о для из от'.split(' '),
  uk: 'і й та або в у на з із до по для від'.split(' '),
};

/** Without accents and capitals: "Castaño" is found by "castano". */
const plain = (text: string) => text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const words = (text = '') =>
  plain(text)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);

/** A mistyped word: one letter missing, added, swapped or wrong from five letters on, two from nine. */
function near(asked: string, word: string) {
  if (asked.length < 5 || asked[0] !== word[0]) return false;
  let before = Array.from({ length: word.length + 1 }, (_, i) => i);
  let older = before;
  for (let i = 1; i <= asked.length; i++) {
    const now = [i];
    for (let j = 1; j <= word.length; j++) {
      const same = asked[i - 1] === word[j - 1] ? 0 : 1;
      now[j] = Math.min(before[j]! + 1, now[j - 1]! + 1, before[j - 1]! + same);
      if (i > 1 && j > 1 && asked[i - 1] === word[j - 2] && asked[i - 2] === word[j - 1])
        now[j] = Math.min(now[j]!, older[j - 2]! + 1);
    }
    older = before;
    before = now;
  }
  // the end of the word may not be typed yet
  return Math.min(...before) <= (asked.length > 8 ? 2 : 1);
}

/** Every word of the question has to begin a word of the entry. Best matches first; equal ones keep their order. */
export function searchEntries<T extends SearchEntry>(
  entries: readonly T[],
  question: string,
  { skip = [], limit = Infinity }: SearchOptions = {},
): T[] {
  const all = words(question);
  const small = new Set(skip.map(plain));
  const meaning = all.filter((word) => !small.has(word));
  // entries are matched by the start of a word, so a plural finds the singular
  const asked = (meaning.length ? meaning : all).map((word) =>
    word.length > 4 ? word.replace(/e?s$/, '') : word,
  );
  if (!asked.length) return [];
  return entries
    .map((entry) => {
      const title = words(entry.title);
      const keys = words(entry.keys);
      const text = words(entry.text);
      const scores = asked.map((word) => {
        const begins = (other: string) => other.startsWith(word);
        if (title.some(begins)) return 3;
        if (keys.some(begins)) return 2;
        if (text.some(begins)) return 1;
        return [...title, ...keys].some((other) => near(word, other)) ? 0.5 : 0;
      });
      const exact = title.join(' ') === all.join(' ') ? 1 : 0;
      return {
        entry,
        score: scores.includes(0) ? 0 : scores.reduce((sum: number, score) => sum + score, exact),
      };
    })
    .filter(({ score }) => score)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ entry }) => entry);
}
