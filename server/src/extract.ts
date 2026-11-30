import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';

// Claude Haiku 5.5: reading a word list off a page is simple extraction, and it costs about 40 times less than Opus.
// Set IMPORT_MODEL on the server to try another model.
export const MODEL = process.env.IMPORT_MODEL || 'claude-haiku-5-5';
const EFFORT = (process.env.IMPORT_EFFORT || 'low') as 'low' | 'medium' | 'high';
// Server-side refusal fallbacks are available on these models only.
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1', 'claude-opus-5']);

export const ImportResult = z.object({
  title: z.string().describe('Short Russian name for the new set, 2-4 words, e.g. "Слова из учебника, урок 5"'),
  cards: z.array(
    z.object({
      fr: z.string().describe('French word or phrase, with article for nouns: "La pomme", "Le chat"'),
      ru: z.string().describe('Russian translation'),
      say: z.string().describe('Pronunciation in Cyrillic, e.g. "Ла пом"'),
      note: z.string().describe('Short pronunciation or usage hint in Russian, in parentheses, or empty string'),
    }),
  ),
});
export type ImportResult = z.infer<typeof ImportResult>;

const SYSTEM = `You turn photos and documents into French flashcards for a Russian-speaking learner (A1-A2).

Find the words and phrases on the page that the learner is meant to learn: vocabulary lists, glossaries, highlighted or underlined words, words from a textbook lesson, including useful words that appear only in example sentences or exercises. If the page is ordinary French text, pick the useful words a beginner would not know yet. If the list is in Russian, translate it into French.

For each card:
- fr: the French word or phrase. Give nouns with their article (Le/La/L'/Les). For an adjective with a feminine form write it like "Content(e)" or "Heureux / Heureuse".
- ru: a natural Russian translation.
- say: the pronunciation in Cyrillic, following the rules below.
- note: one short hint in Russian in parentheses about silent letters, nasal sounds, a voiced final consonant or usage, like "(«t» на конце не читается)" or "(«ge» на конце = «ж», не «ш»)". Empty string if nothing is worth noting.

Cyrillic pronunciation rules (follow them exactly):
- la = "ла" (never "ля"); le, de, je, ce, me, ne, que, te, se = "лё", "дё", "жё", "сё", "мё", "нё", "кё", "тё", "сё"; les, des, mes, tes, ses, ces = "лэ", "дэ", "мэ", "тэ", "сэ", "сэ".
- é, è, ê, ai, ei, -et, -er, -ez = "э". After a consonant always write "э", never "е" ("мэзон", "экспликэ", "юнивэрситэ"). Write "е" only after "ь" or "й" ("рьен", "пье").
- u = "ю"; ou = "у"; oi = "уа"; eu, œu = "ё"; au, eau = "о"; ill = "ий" after i and "й" after other vowels ("фий", "травай", "жюийе"); gn = "нь"; ch = "ш"; j, and g before e/i/y = "ж"; qu = "к"; h is silent.
- Nasal vowels: an, en, am, em = "ан"; on, om = "он"; in, ain, ein, im, un, um = "эн"; ien = "ьен"; oin = "уэн". Before b or p write "м" instead of "н": "ам", "ом", "эм" ("Комбьен", "Сэптамбр", "Эмпортан").
- A nasal followed by a vowel in liaison loses its nasal sound and links: "Bon appétit" = "Бонапэти", "Un ami" = "Энами", "Mon enfant" = "Монанфан".
- Final consonants: usually silent (-s, -t, -d, -x, -z, -p, -e), except c, r, f, l (and -er/-ez = "э"). Verb ending -ent is silent ("ils parlent" = "Иль парль"). Keep a final nasal "н" ("Le pantalon" = "Лё панталон").
- No final devoicing. A final б, в, г, д, ж, з keeps its voice ("Руж", "Роз", "Роб", "Малад", "Ливр"). Never write it as п, ф, к, т, ш, с, and say so in note, like "(«ge» на конце = «ж», не «ш»)". Words spelled with a voiceless final keep it ("Сэт", "Шэф", "Сак").
- Liaison and enchaînement are written together: a pronounced final consonant moves to the next word's vowel. "Les enfants" = "Лэзанфан", "Vous êtes" = "Вузэт", "Il est" = "Илэ", "Il a" = "Ила", "Quelle heure" = "Кэлёр", "Quel âge" = "Кэлаж". Elision too: "L'école" = "Лэколь". No liaison before h aspiré ("Les héros" = "Лэ эро").
- Feminine forms: for "Word(e)" give both forms when the sound differs: "Vert(e)" = "Вэр / Вэрт", "Gris(e)" = "Гри / Гриз", "Français(e)" = "Франсэ / Франсэз". If they sound the same, give one ("Ami(e)" = "Ами").
- Stress is always on the last pronounced syllable; do not mark it.
- Transcribe every word: "Une chemise" = "Юн шмиз", "Un pull" = "Эн пюль".
- Start with a capital letter. For "A / B" give both parts: "Лё пэр / Ла мэр".
Examples: "Bonjour" = "Бонжур", "La pomme" = "Ла пом", "Le chien" = "Лё шьен", "Septembre" = "Сэптамбр", "Cinq" = "Сэнк", "Le pain" = "Лё пэн", "L'ordinateur" = "Лординатёр", "Le jus" = "Лё жю", "S'il vous plaît" = "Силь ву плэ", "Le pantalon" = "Лё панталон" (keep the final nasal "н"), "Porter" = "Портэ" (-er, -ez, -et = "э").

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
      throw new InputError(`Этот тип файла не подходит (${f.mediaType}). Нужно фото (JPEG, PNG, WebP), PDF или текстовый файл.`);
    }
  }
  if (text?.trim()) blocks.push({ type: 'document', source: { type: 'text', media_type: 'text/plain', data: text } });
  if (!blocks.length) throw new InputError('Нечего читать: добавьте хотя бы один файл.');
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
    output_config: { format: betaZodOutputFormat(ImportResult), effort: EFFORT }, // low effort: little thinking, fewer billed tokens
    ...(fallback ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const } : {}),
  });
  if (response.stop_reason === 'refusal') throw new InputError('Не получилось обработать файл. Попробуйте другое фото или документ.');
  if (response.stop_reason === 'max_tokens') throw new InputError('Слишком много слов за один раз. Разделите документ на части.');
  const u = response.usage;
  console.log(`import: ${files.length} file(s), model ${response.model}, in ${u.input_tokens}, out ${u.output_tokens}, cards ${response.parsed_output?.cards.length ?? 0}`);
  if (!response.parsed_output) throw new Error('Сервис не вернул карточки.');
  return response.parsed_output;
}
