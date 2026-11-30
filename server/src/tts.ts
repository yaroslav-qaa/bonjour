// French audio for imported words, made with Google Cloud Text-to-Speech.
// Preset words have recordings in the app itself; this is only for words that came from photos and documents.
// Set GOOGLE_TTS_KEY (an API key with the Text-to-Speech API enabled). GOOGLE_TTS_VOICE picks a voice, e.g. fr-FR-Neural2-F.

export const TTS_KEY = process.env.GOOGLE_TTS_KEY || '';
const VOICE = process.env.GOOGLE_TTS_VOICE || '';
const MAX_TEXTS = 200;
const MAX_CHARS = 300;
const cache = new Map<string, string>(); // text -> base64 MP3, most recent last

export class TtsError extends Error {}

async function synthesize(text: string, fetchFn: typeof fetch): Promise<string> {
  const hit = cache.get(text);
  if (hit) { cache.delete(text); cache.set(text, hit); return hit; }
  const res = await fetchFn('https://texttospeech.googleapis.com/v1/text:synthesize?key=' + encodeURIComponent(TTS_KEY), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      input: { text },
      voice: VOICE ? { languageCode: 'fr-FR', name: VOICE } : { languageCode: 'fr-FR', ssmlGender: 'FEMALE' },
      audioConfig: { audioEncoding: 'MP3', speakingRate: 0.9 },
    }),
  });
  const body = (await res.json().catch(() => ({}))) as { audioContent?: string; error?: { message?: string } };
  if (!res.ok || !body.audioContent) throw new Error('tts ' + res.status + ' ' + (body.error?.message ?? ''));
  cache.set(text, body.audioContent);
  if (cache.size > 3000) cache.delete(cache.keys().next().value as string);
  return body.audioContent;
}

/** Audio for each text as base64 MP3; texts that failed are left out. */
export async function speakAll(input: unknown, fetchFn: typeof fetch = fetch): Promise<Record<string, string>> {
  if (!Array.isArray(input)) throw new TtsError('texts: нужен список');
  const texts = [...new Set(input.filter((t): t is string => typeof t === 'string').map((t) => t.trim()).filter((t) => t && t.length <= MAX_CHARS))];
  if (texts.length > MAX_TEXTS) throw new TtsError('Слишком много слов за раз.');
  const out: Record<string, string> = {};
  let next = 0;
  const worker = async () => {
    while (next < texts.length) {
      const t = texts[next++];
      try { out[t] = await synthesize(t, fetchFn); } catch (e) { console.error(String(e).slice(0, 200)); }
    }
  };
  await Promise.all([worker(), worker(), worker(), worker()]);
  console.log(`tts: ${texts.length} text(s), ${Object.keys(out).length} ok`);
  return out;
}
