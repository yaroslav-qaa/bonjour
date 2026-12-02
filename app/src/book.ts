// The «Учебник»: lesson pages (rules, text, words, exercises) joined with the lesson tests. Pure logic, no React.
import { BOOK_INTRO } from './data/book1.ts';
import { BOOK_MAIN } from './data/book2.ts';
import type { BookLesson, Exercise } from './data/bookTypes.ts';
import { checkWriting, type WriteResult } from './logic.ts';
import { ALL_TESTS, LESSONS, type Lesson, type TestDef } from './tests.ts';

export type { BookLesson, Exercise };
export const BOOK: BookLesson[] = [...BOOK_INTRO, ...BOOK_MAIN];

export type Page = { lesson: Lesson; book: BookLesson; test: TestDef };

/** Every lesson with its page and its test, in book order. */
export const PAGES: Page[] = LESSONS.map((lesson) => ({
  lesson,
  book: BOOK.find((b) => b.n === lesson.n)!,
  test: ALL_TESTS.find((t) => !t.review && t.lessons[0] === lesson.n)!,
}));

/** The book's contents: lessons with the reviews (Révision A, B, C) after the lessons they cover. */
export type Entry = { kind: 'lesson'; page: Page } | { kind: 'review'; test: TestDef };
export const CONTENTS: { title: string; entries: Entry[] }[] = [
  { title: 'Вводный курс', entries: entries(1, 16) },
  { title: 'Основной курс', entries: entries(17, 29) },
];
function entries(from: number, to: number): Entry[] {
  const out: Entry[] = [];
  for (const p of PAGES.filter((x) => x.lesson.n >= from && x.lesson.n <= to)) {
    out.push({ kind: 'lesson', page: p });
    for (const r of ALL_TESTS.filter((t) => t.review && t.lessons[t.lessons.length - 1] === p.lesson.n)) out.push({ kind: 'review', test: r });
  }
  return out;
}

/** A typed answer: any of the variants joined by "|" counts; accents are checked as in the writing practice. */
export function checkTyped(answer: string, typed: string): WriteResult {
  let best: WriteResult = 'wrong';
  for (const a of answer.split('|')) {
    const r = checkWriting(a, typed);
    if (r === 'exact') return r;
    if (r === 'accents') best = r;
  }
  return best;
}

/** A shuffle that is the same every time for the same seed text. */
export function mix<T>(items: T[], seed: string): T[] {
  let h = 0;
  for (const ch of seed) h = (Math.imul(h, 31) + ch.charCodeAt(0)) >>> 0;
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    h = (Math.imul(h, 1103515245) + 12345) >>> 0;
    const j = h % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Words of an "order" item in a fixed shuffled order, never already solved. */
export function scrambled(fr: string): string[] {
  const out = mix(fr.split(/\s+/), fr);
  if (out.join(' ') === fr && out.length > 1) out.push(out.shift()!);
  return out;
}

/** French lines a lesson page can read aloud: examples, the text and the "order" sentences. */
export function pageTexts(b: BookLesson): string[] {
  return [
    ...b.rules.flatMap((r) => (r.ex ?? []).map((e) => e[0])),
    ...(b.drill ?? []),
    ...b.text.lines.map((l) => l[0]),
    ...(b.dialogue ?? []).map((l) => l[0]),
    ...b.exercises.flatMap((x) => (x.kind === 'order' ? x.items.map((i) => i.fr) : [])),
  ];
}

/** Every French line the textbook pages read aloud, for the recordings. */
export function bookTexts(): string[] {
  return BOOK.flatMap(pageTexts);
}
