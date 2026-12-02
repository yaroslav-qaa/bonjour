// Lesson tests from the textbook: which tests exist and how one run of questions is built.
// Pure logic, no React or storage, tested with `npm test`.
import { INTRO } from './data/lessons1.ts';
import { MAIN } from './data/lessons2.ts';
import type { Lesson, Question } from './data/lessonTypes.ts';

export type { Lesson, Question };
export const LESSONS: Lesson[] = [...INTRO, ...MAIN];

/** A test in the list: one lesson, or a review of several lessons (Révision A, B, C as in the book). */
export type TestDef = { id: string; title: string; sub: string; lessons: number[]; review: boolean };

const lessonTest = (l: Lesson): TestDef => ({ id: 'l' + l.n, title: l.title, sub: l.topics, lessons: [l.n], review: false });
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const review = (letter: string, a: number, b: number): TestDef => ({
  id: 'r' + letter, title: 'Révision ' + letter, sub: `Повторение уроков ${a}–${b}`, lessons: range(a, b), review: true,
});

/** The tests in book order, split into the introductory and the main course. */
export const SECTIONS: { title: string; tests: TestDef[] }[] = [
  { title: 'Вводный курс', tests: [...INTRO.map(lessonTest), review('A', 1, 16)] },
  {
    title: 'Основной курс',
    tests: [
      ...MAIN.filter((l) => l.n <= 22).map(lessonTest), review('B', 17, 22),
      ...MAIN.filter((l) => l.n > 22).map(lessonTest), review('C', 23, 29),
    ],
  },
];
export const ALL_TESTS: TestDef[] = SECTIONS.flatMap((s) => s.tests);

export type Item = {
  kind: 'fr' | 'ru' | 'grammar'; // fr: French word, pick the Russian; ru: the other way round
  lesson: number;
  prompt: string;
  answer: string;
  options: string[];
  hint?: string;
  say?: string; // French to read aloud once answered
};

export const WORDS_PER_LESSON = 8;
export const REVIEW_SIZE = 20;
export const PASS = 0.8;

function shuffle<T>(a: T[], rnd: () => number): T[] {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** "Il ___ beau. (сегодня)" + "fait" -> "Il fait beau." when the prompt is French; otherwise nothing to read. */
export function filled(q: string, a: string): string | undefined {
  if (!q.includes('___')) return undefined;
  const fr = q.replace(/\s*\([^)]*\)/g, '').trim();
  if (/[а-яё]/i.test(fr)) return undefined;
  return fr.replace('___', a).replace(/'\s+/g, "'").replace(/\s+([.,!?])/g, '$1').replace(/\s+/g, ' ').trim();
}

/** Up to n wrong options: first from the same lesson, then from the rest of the book. */
function distractors(right: string, own: string[], all: string[], n: number, rnd: () => number): string[] {
  const seen = new Set([right.toLowerCase()]);
  const out: string[] = [];
  for (const x of [...shuffle(own, rnd), ...shuffle(all, rnd)]) {
    const k = x.toLowerCase();
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x);
    if (out.length === n) break;
  }
  return out;
}

const allFr = () => LESSONS.flatMap((l) => l.words.map((w) => w[0]));
const allRu = () => LESSONS.flatMap((l) => l.words.map((w) => w[1]));

function wordItem(l: Lesson, [fr, ru]: [string, string], toRu: boolean, rnd: () => number): Item {
  const right = toRu ? ru : fr;
  const own = l.words.map((w) => (toRu ? w[1] : w[0]));
  const wrong = distractors(right, own, toRu ? allRu() : allFr(), 3, rnd);
  return { kind: toRu ? 'fr' : 'ru', lesson: l.n, prompt: toRu ? fr : ru, answer: right, options: shuffle([right, ...wrong], rnd), say: fr };
}

function grammarItem(l: Lesson, q: Question, rnd: () => number): Item {
  return { kind: 'grammar', lesson: l.n, prompt: q.q, answer: q.a, options: shuffle([q.a, ...q.w], rnd), hint: q.hint, say: filled(q.q, q.a) };
}

/** Every French text a test can read aloud (words and filled-in grammar lines), for the recordings. */
export function spokenTexts(): string[] {
  return LESSONS.flatMap((l) => [
    ...l.words.map((w) => w[0]),
    ...l.grammar.map((q) => filled(q.q, q.a)).filter((x): x is string => !!x),
  ]);
}

/** One run of a test: a lesson gives its words (both directions) and all its grammar; a review mixes all its lessons. */
export function buildTest(t: TestDef, rnd: () => number = Math.random): Item[] {
  const lessons = LESSONS.filter((l) => t.lessons.includes(l.n));
  if (!t.review) {
    const l = lessons[0];
    if (!l) return [];
    const words = shuffle(l.words, rnd).slice(0, WORDS_PER_LESSON).map((w, i) => wordItem(l, w, i % 2 === 0, rnd));
    return shuffle([...words, ...l.grammar.map((q) => grammarItem(l, q, rnd))], rnd);
  }
  const grammar = shuffle(lessons.flatMap((l) => l.grammar.map((q) => ({ l, q }))), rnd).slice(0, Math.round(REVIEW_SIZE * 0.6));
  const words = shuffle(lessons.flatMap((l) => l.words.map((w) => ({ l, w }))), rnd)
    .slice(0, REVIEW_SIZE - grammar.length)
    .map(({ l, w }, i) => wordItem(l, w, i % 2 === 0, rnd));
  return shuffle([...grammar.map(({ l, q }) => grammarItem(l, q, rnd)), ...words], rnd);
}

export type Score = { best: number; total: number; at: number };
export type Scores = Record<string, Score>;

/** Keeps the better result of a test (the newer one when equal). */
export function saveScore(scores: Scores, id: string, right: number, total: number, now: number): Scores {
  const old = scores[id];
  if (old && old.best / old.total > right / total) return scores;
  return { ...scores, [id]: { best: right, total, at: now } };
}

export const passed = (s: Score | undefined) => !!s && s.best / s.total >= PASS;
