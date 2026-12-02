// All grammar topics, in learning order.
import type { GrammarSection, Topic } from '../grammar.ts';
import { ARTICLES, NOUNS } from './grammar/articles.ts';
import { ADJECTIVES } from './grammar/adjectives.ts';
import { PRONOUNS } from './grammar/pronouns.ts';
import { VERBS, VERB_PAGES } from './grammar/verbs.ts';
import { TENSES } from './grammar/tenses.ts';
import { ADVERBS } from './grammar/adverbs.ts';
import { PREPOSITIONS } from './grammar/prepositions.ts';
import { NUMBERS } from './grammar/numbers.ts';

export const GRAMMAR: GrammarSection[] = [ARTICLES, NOUNS, ADJECTIVES, PRONOUNS, VERBS, VERB_PAGES, TENSES, ADVERBS, PREPOSITIONS, NUMBERS];
export const ALL_TOPICS: Topic[] = GRAMMAR.flatMap((s) => s.topics);
