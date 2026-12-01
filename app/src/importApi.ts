import type { Card } from './logic';

// Address of the import service (server/ folder) and its shared token, set at build time:
// EXPO_PUBLIC_IMPORT_URL=https://... EXPO_PUBLIC_IMPORT_TOKEN=... (see app/.env.example)
const URL_ = process.env.EXPO_PUBLIC_IMPORT_URL ?? '';
const TOKEN = process.env.EXPO_PUBLIC_IMPORT_TOKEN ?? '';

export const importConfigured = !!URL_;

/** The free server sleeps when idle; ping it as soon as the import screen opens so it is awake by the upload. */
export function wakeUp() {
  if (URL_) fetch(URL_.replace(/\/$/, '') + '/health').catch(() => {});
}

export type UploadFile = { name: string; mediaType: string; data: string; preview?: string };

export async function makeCards(files: UploadFile[]): Promise<{ title: string; cards: Card[] }> {
  if (!URL_) throw new Error('Сервис импорта не настроен (EXPO_PUBLIC_IMPORT_URL).');
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 180_000);
  try {
    const res = await fetch(URL_.replace(/\/$/, '') + '/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-app-token': TOKEN },
      body: JSON.stringify({ files: files.map(({ name, mediaType, data }) => ({ name, mediaType, data })) }),
      signal: ctrl.signal,
    });
    const body = (await res.json().catch(() => ({}))) as { title?: string; cards?: Card[]; error?: string };
    if (!res.ok) throw new Error(body.error || 'Ошибка сервиса (' + res.status + ')');
    return { title: body.title ?? '', cards: body.cards ?? [] };
  } catch (e) {
    if (e instanceof Error && e.name === 'AbortError') throw new Error('Сервис не ответил вовремя. Попробуйте файл поменьше.');
    if (e instanceof TypeError) throw new Error('Нет связи с сервисом импорта. Проверьте интернет.');
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/** Translation, pronunciation and hint for one French word typed by hand (same service and rules as photo import). */
export async function fillWord(fr: string): Promise<Card | null> {
  if (!URL_) throw new Error('Сервис импорта не настроен.');
  try {
    const res = await fetch(URL_.replace(/\/$/, '') + '/import', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-app-token': TOKEN },
      body: JSON.stringify({ text: fr }),
    });
    const body = (await res.json().catch(() => ({}))) as { cards?: Card[]; error?: string };
    if (!res.ok) throw new Error(body.error || 'Ошибка сервиса (' + res.status + ')');
    return body.cards?.[0] ?? null;
  } catch (e) {
    if (e instanceof TypeError) throw new Error('Нет связи с сервисом. Проверьте интернет.');
    throw e;
  }
}
