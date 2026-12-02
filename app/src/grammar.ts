// Grammar reference: types, small builders for the topic data, and quiz helpers.
// Topics and their order follow the grammar section of frenchblogs.info; every text is written anew for the app.
import type { IconName } from './ui.ts';

export type Block =
  | { k: 'p'; text: string }
  | { k: 'h'; text: string }
  | { k: 'rule'; text: string }
  | { k: 'tip'; text: string }
  | { k: 'ex'; items: [fr: string, ru: string][] }
  | { k: 'table'; head?: string[]; rows: string[][] }
  | { k: 'list'; items: [main: string, note: string][]; cols?: boolean }
  | { k: 'formula'; parts: string[] }
  | { k: 'timeline'; marks: { label: string; at: number; on?: boolean }[] };

export type Question = { q: string; a: string; o: string[]; hint?: string };

export type Topic = {
  id: string;
  title: string;
  fr: string; // French name of the topic, shown under the title
  icon: IconName;
  word: string; // the key French word on the topic's picture
  blocks: Block[];
  quiz: Question[];
};

export type GrammarSection = { title: string; icon: IconName; topics: Topic[] };

export const p = (text: string): Block => ({ k: 'p', text });
export const h = (text: string): Block => ({ k: 'h', text });
export const rule = (text: string): Block => ({ k: 'rule', text });
export const tip = (text: string): Block => ({ k: 'tip', text });
export const ex = (...items: [string, string][]): Block => ({ k: 'ex', items });
export const table = (head: string[] | undefined, ...rows: string[][]): Block => ({ k: 'table', head, rows });
/** Plain lines "main — note" for things that are not real tables. */
export const list = (...items: [string, string][]): Block => ({ k: 'list', items });
/** The same in two columns, for short pairs such as numbers. */
export const list2 = (...items: [string, string][]): Block => ({ k: 'list', items, cols: true });
export const formula = (...parts: string[]): Block => ({ k: 'formula', parts });
/** Points on a past → future line; `at` runs from 0 (far past) to 1 (far future), now is 0.5. */
export const timeline = (...marks: { label: string; at: number; on?: boolean }[]): Block => ({ k: 'timeline', marks });

/** Answer and wrong options in a stable shuffled order (same order every time for the same question). */
export function options(q: Question): string[] {
  const all = [q.a, ...q.o];
  let seed = 0;
  for (const ch of q.q) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  return all
    .map((v, i) => ({ v, r: ((seed + i * 2654435761) >>> 0) % 1000 }))
    .sort((x, y) => x.r - y.r)
    .map((x) => x.v);
}

export type GrammarScores = Record<string, { best: number; total: number }>;

/** A topic counts as learned when its check had at least 80% right once. */
export const learned = (s?: { best: number; total: number }) => !!s && s.total > 0 && s.best / s.total >= 0.8;

export function saveGrammarScore(scores: GrammarScores, id: string, right: number, total: number): GrammarScores {
  const old = scores[id];
  if (old && old.best >= right) return scores;
  return { ...scores, [id]: { best: right, total } };
}

/** What the voice reads for an example line: "le 1er mai (le premier mai)" -> "le premier mai", "grand → grande" -> "grand, grande", "21 vingt et un" -> "vingt et un". */
export function grammarSpeech(fr: string): string {
  const inner = fr.match(/\(([^)]{4,})\)/);
  if (inner && /[a-zà-ÿ]/i.test(inner[1]) && !/[а-яё]/i.test(inner[1])) return inner[1].trim();
  return fr.replace(/\s*→\s*/g, ', ').replace(/^\d[\d\s]*\s+(?=[a-zà-ÿ])/i, '').trim();
}

/** A quiz line with the right answer filled in, when the line is a French sentence; null otherwise. */
export function quizSentence(q: Question): string | null {
  const sentence = q.q.replace(/\s*\(.*?\)/g, '');
  if (!sentence.includes('…') || /[а-яё]/i.test(sentence + q.a)) return null;
  return grammarSpeech(sentence.replace('…', q.a).replace(/\s+([.,!?])/g, '$1').replace(/'\s+/g, "'"));
}

/** Every French text the grammar pages can play, for the recorded audio (scripts/audio-list.ts). */
export function grammarSpoken(sections: GrammarSection[]): string[] {
  return sections.flatMap((s) => s.topics.flatMap((t) => [
    ...t.blocks.flatMap((b) => (b.k === 'ex' ? b.items.map(([fr]) => grammarSpeech(fr)) : [])),
    ...t.quiz.map(quizSentence).filter((x): x is string => !!x),
  ]));
}
