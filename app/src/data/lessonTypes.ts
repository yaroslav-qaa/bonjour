// Lesson tests built from the textbook. Pure data and types, no React here.

/** One multiple-choice question: the prompt (a blank is "___"), the right answer, wrong options, a one-line rule. */
export type Question = { q: string; a: string; w: string[]; hint?: string };
export type Lesson = {
  n: number; // lesson number in the book
  title: string;
  topics: string; // short list of the grammar in the lesson
  text?: string; // the lesson's main text (main course)
  words: [string, string][]; // [French, Russian]
  grammar: Question[];
};

export const g = (q: string, a: string, w: string[], hint?: string): Question => ({ q, a, w, hint });
