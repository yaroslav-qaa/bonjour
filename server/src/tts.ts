// Audio made with Google Cloud Text-to-Speech: French for imported words (preset words have recordings in the
// app itself) and Russian for dictation from Russian.
// Set GOOGLE_TTS_KEY (an API key with the Text-to-Speech API enabled). GOOGLE_TTS_VOICE picks a voice, e.g. fr-FR-Neural2-F.

export const TTS_KEY = process.env.GOOGLE_TTS_KEY || '';
const VOICE = process.env.GOOGLE_TTS_VOICE || ''; // French voice
export type Lang = 'fr' | 'ru';
const MAX_TEXTS = 200;
const MAX_CHARS = 300;
const cache = new Map<string, string>(); // text -> base64 MP3, most recent last

export class TtsError extends Error {}

async function synthesize(text: string, lang: Lang, fetchFn: typeof fetch): Promise<string> {
  const id = lang + '|' + text;
  const hit = cache.get(id);
  if (hit) { cache.delete(id); cache.set(id, hit); return hit; }
  const res = await fetchFn('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + encodeURIComponent(TTS_KEY), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      input: { text },
      voice: lang === 'ru' ? { languageCode: 'ru-RU', ssmlGender: 'FEMALE' } : VOICE ? { languageCode: 'fr-FR', name: VOICE } : { languageCode: 'fr-FR', ssmlGender: 'FEMALE' },
      audioConfig: { audioEncoding: 'MP3', speakingRate: 0.9 },
    }),
  });
  const body = (await res.json().catch(() => ({}))) as { audioContent?: string; error?: { message?: string } };
  if (!res.ok || !body.audioContent) throw new Error('tts ' + res.status + ' ' + (body.error?.message ?? ''));
  cache.set(id, body.audioContent);
  if (cache.size > 3000) cache.delete(cache.keys().next().value as string);
  return body.audioContent;
}

/** Audio for each text as base64 MP3; texts that failed are left out. */
export async function speakAll(input: unknown, lang: Lang = 'fr', fetchFn: typeof fetch = fetch): Promise<Record<string, string>> {
  if (!Array.isArray(input)) throw new TtsError('texts: нужен список');
  const texts = [...new Set(input.filter((t): t is string => typeof t === 'string').map((t) => t.trim()).filter((t) => t && t.length <= MAX_CHARS))];
  if (texts.length > MAX_TEXTS) throw new TtsError('Слишком много слов за раз.');
  const out: Record<string, string> = {};
  let next = 0;
  const worker = async () => {
    while (next < texts.length) {
      const t = texts[next++];
      try { out[t] = await synthesize(t, lang, fetchFn); } catch (e) { console.error(String(e).slice(0, 200)); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log(`tts ${lang}: ${texts.length} text(s), ${Object.keys(out).length} ok`);
  return out;
}
