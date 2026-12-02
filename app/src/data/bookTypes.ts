// The «Учебник» pages: one page per lesson of Popova & Kazakova, "Французский язык", following the book's
// order and topics. Rules are explained in our own words, the short texts and the exercises are written for
// the app (the book's own texts and exercises are not copied). Pure data, no React.
import type { Question } from './lessonTypes.ts';

/** A rule: a heading, a short explanation, examples [French, Russian]. */
export type Rule = { title: string; body: string; ex?: [string, string][] };

/** Exercises: pick an option, type the missing part, or build the sentence from its words. */
export type Exercise =
  | { kind: 'choose'; title: string; items: Question[] }
  | { kind: 'type'; title: string; items: { q: string; a: string; hint?: string }[] } // a: accepted answers joined by "|"
  | { kind: 'order'; title: string; items: { fr: string; ru: string }[] };

export type BookLesson = {
  n: number;
  sound?: string; // phonetics of the introductory lessons, e.g. "Гласный [a]"
  reading?: string[]; // reading rules
  drill?: string[]; // reading practice: words to read aloud, as in the book's «Упражнения в чтении»
  rules: Rule[];
  text: { title: string; lines: [string, string][] };
  dialogue?: [string, string][]; // a short dialogue to learn, [French, Russian]
  exercises: Exercise[];
};

export const R = (title: string, body: string, ex?: [string, string][]): Rule => ({ title, body, ex });
export const choose = (title: string, items: Question[]): Exercise => ({ kind: 'choose', title, items });
export const type = (title: string, items: [string, string, string?][]): Exercise => ({
  kind: 'type', title, items: items.map(([q, a, hint]) => ({ q, a, hint })),
});
export const order = (title: string, items: [string, string][]): Exercise => ({
  kind: 'order', title, items: items.map(([fr, ru]) => ({ fr, ru })),
});
