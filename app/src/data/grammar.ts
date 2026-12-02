// All grammar topics, in learning order.
import type { GrammarSection, Topic } from '../grammar.ts';
import { ADJECTIVES, ARTICLES, NOUNS, PRONOUNS } from './grammar1.ts';
import { TENSES, VERBS } from './grammar2.ts';
import { ADVERBS, NUMBERS, PREPOSITIONS } from './grammar3.ts';

export const GRAMMAR: GrammarSection[] = [ARTICLES, NOUNS, ADJECTIVES, PRONOUNS, VERBS, TENSES, ADVERBS, PREPOSITIONS, NUMBERS];
export const ALL_TOPICS: Topic[] = GRAMMAR.flatMap((s) => s.topics);
