import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

export const MODEL = process.env.IMPORT_MODEL || 'claude-opus-5-5';
// Server-side refusal fallbacks are available on these models only.
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1', 'claude-opus-5']);

export const ImportResult = z.object({
  title: z.string().describe('Short Russian name for the new set, 2-4 words, e.g. "Слова из учебника, урок 5"'),
  cards: z.array(
    z.object({
      fr: z.string().describe('French word or phrase, with article for nouns: "La pomme", "Le chat"'),
      ru: z.string().describe('Russian translation'),
      say: z.string().describe('Pronunciation in Cyrillic, e.g. "Ля пом"'),
      note: z.string().describe('Short pronunciation or usage hint in Russian, in parentheses, or empty string'),
    }),
  ),
});
export type ImportResult = z.infer<typeof ImportResult>;

const SYSTEM = `You turn photos and documents into French flashcards for a Russian-speaking learner (A1-A2).

Find the words and phrases on the page that the learner is meant to learn: vocabulary lists, glossaries, highlighted or underlined words, words from a textbook lesson. If the page is ordinary French text, pick the useful words a beginner would not know yet. If the list is in Russian, translate it into French.

For each card:
- fr: the French word or phrase. Give nouns with their article (Le/La/L'/Les). For an adjective with a feminine form write it like "Content(e)" or "Heureux / Heureuse".
- ru: a natural Russian translation.
- say: the pronunciation written in Cyrillic, like "Бонжур", "Ля пом", "Лё шьен".
- note: one short hint in Russian in parentheses about silent letters, nasal sounds or usage, like "(«t» на конце не читается)". Empty string if nothing is worth noting.

Keep the order of the page. Leave out duplicates, page numbers, exercise instructions and names. At most 150 cards. If nothing on the page can be turned into French cards, return an empty list.`;

export type InputFile = { name?: string; mediaType: string; data: string };
type Block = Anthropic.Beta.Messages.BetaContentBlockParam;

const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'] as const;
type ImageType = (typeof IMAGE_TYPES)[number];

export class InputError extends Error {}

export function toBlocks(files: InputFile[], text?: string): Block[] {
  const blocks: Block[] = [];
  for (const f of files) {
    const type = f.mediaType.toLowerCase();
    if ((IMAGE_TYPES as readonly string[]).includes(type)) {
      blocks.push({ type: 'image', source: { type: 'base64', media_type: type as ImageType, data: f.data } });
    } else if (type === 'application/pdf') {
      blocks.push({ type: 'document', source: { type: 'base64', media_type: 'application/pdf', data: f.data } });
    } else if (type.startsWith('text/')) {
      blocks.push({ type: 'document', source: { type: 'text', media_type: 'text/plain', data: Buffer.from(f.data, 'base64').toString('utf8') } });
    } else {
      throw new InputError(`Unsupported file type: ${f.mediaType}. Use a photo (JPEG, PNG, WebP), a PDF or a text file.`);
    }
  }
  if (text?.trim()) blocks.push({ type: 'document', source: { type: 'text', media_type: 'text/plain', data: text } });
  if (!blocks.length) throw new InputError('Nothing to read: send at least one file or some text.');
  blocks.push({ type: 'text', text: 'Make flashcards from this.' });
  return blocks;
}

export async function extractCards(client: Anthropic, files: InputFile[], text?: string): Promise<ImportResult> {
  const content = toBlocks(files, text);
  const fallback = FALLBACK_MODELS.has(MODEL);
  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    system: SYSTEM,
    messages: [{ role: 'user', content }],
    output_config: { format: betaZodOutputFormat(ImportResult) },
    ...(fallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
  });
  if (response.stop_reason === 'refusal') throw new InputError('The file could not be processed. Try another photo or document.');
  if (response.stop_reason === 'max_tokens') throw new InputError('Too many words on one upload. Split the document into smaller parts.');
  if (!response.parsed_output) throw new Error('The model returned no cards.');
  return response.parsed_output;
}
