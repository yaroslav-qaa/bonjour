// Audio for imported words, and Russian audio for dictation (web): fetched once from the import service, kept in the browser's Cache Storage,
// and turned into blob URLs at start, so a tap can play it at once (iPhone needs play() inside the tap).
import { Platform } from 'react-native';
import { audioKey, russianSpeakable, speakable } from './say';
import recorded from './data/audio.json';

const URL_ = (process.env.EXPO_PUBLIC_IMPORT_URL ?? '').replace(/\/$/, '');
const TOKEN = process.env.EXPO_PUBLIC_IMPORT_TOKEN ?? '';
const STORE = 'bonjour-voice-v1';

/** Keys of preset words with a recording in public/audio. */
export const RECORDED = new Set<string>(recorded as string[]);
/** Fetched audio: voiceKey -> blob URL. */
export const fetched = new Map<string, string>();

const cacheApi = Platform.OS === 'web' && typeof caches !== 'undefined' ? caches : undefined;
const asked = new Set<string>();
let loading: Promise<void> | undefined;

function load(): Promise<void> {
  if (!cacheApi) return Promise.resolve();
  loading ??= cacheApi.open(STORE).then(async (c) => {
    for (const req of await c.keys()) {
      const key = req.url.split('/').pop()?.replace('.mp3', '');
      const res = await c.match(req);
      if (key && res) fetched.set(key, URL.createObjectURL(await res.blob()));
    }
  }).catch(() => {});
  return loading;
}
load();

export type Lang = 'fr' | 'ru';
/** Storage key: French uses audioKey, Russian the same with an "ru" prefix. */
export const voiceKey = (text: string, lang: Lang = 'fr') => (lang === 'ru' ? 'ru' + audioKey(russianSpeakable(text)) : audioKey(text));

function toBlob(b64: string): Blob {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: 'audio/mpeg' });
}

/** Fetches audio for the texts that have none yet (no recording, not fetched before). Safe to call often. */
export async function fetchVoices(frs: string[], lang: Lang = 'fr') {
  if (!cacheApi || !URL_) return;
  await load();
  const want = new Map<string, string>(); // speakable text -> key
  for (const fr of frs) {
    const key = voiceKey(fr, lang);
    if (RECORDED.has(key) || fetched.has(key) || asked.has(key)) continue;
    asked.add(key);
    want.set(lang === 'ru' ? russianSpeakable(fr) : speakable(fr), key);
  }
  const texts = [...want.keys()];
  for (let i = 0; i < texts.length; i += 100) {
    try {
      const res = await fetch(URL_ + '/tts', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-app-token': TOKEN },
        body: JSON.stringify({ texts: texts.slice(i, i + 100), lang }),
      });
      if (!res.ok) return; // not set up on the server, or busy: the device voice is used meanwhile
      const { audio } = (await res.json()) as { audio?: Record<string, string> };
      const c = await cacheApi.open(STORE);
      for (const [text, b64] of Object.entries(audio ?? {})) {
        const key = want.get(text);
        if (!key) continue;
        const blob = toBlob(b64);
        await c.put(new Request('voice/' + key + '.mp3'), new Response(blob, { headers: { 'content-type': 'audio/mpeg' } }));
        fetched.set(key, URL.createObjectURL(blob));
      }
    } catch {
      return;
    }
  }
}
