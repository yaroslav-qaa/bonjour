// Unlocking the textbook's full text (see sealed.ts). The derived key is kept on the device, so the password
// is typed only once.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { SEALED } from './data/bookSealed';
import { deriveKey, fromHex, keyCheck, open, toHex, type Block } from './sealed';

const STORE = 'bonjour-book-key-v1';
let key: Uint8Array | null = null;
let loaded = false;
const cache = new Map<number, Block[]>();
const listeners = new Set<() => void>();
const changed = () => listeners.forEach((f) => f());

const load = AsyncStorage.getItem(STORE).then((hex) => {
  if (hex) { const k = fromHex(hex); if (keyCheck(k) === SEALED.check) key = k; }
  loaded = true;
  changed();
}).catch(() => { loaded = true; changed(); });

/** Lessons that have the full text. */
export const hasFullText = (n: number) => n in SEALED.lessons;

/** Try a password; true when it opens the book. */
export async function unlockBook(password: string): Promise<boolean> {
  await load;
  await new Promise((r) => setTimeout(r, 30)); // let the screen show «Открываю…» before the slow step
  const k = deriveKey(password, SEALED.salt, SEALED.iter);
  if (keyCheck(k) !== SEALED.check) return false;
  key = k;
  await AsyncStorage.setItem(STORE, toHex(k)).catch(() => {});
  changed();
  return true;
}

export function lockBook() {
  key = null;
  cache.clear();
  AsyncStorage.removeItem(STORE).catch(() => {});
  changed();
}

function blocks(n: number): Block[] | null {
  if (!key || !hasFullText(n)) return null;
  if (!cache.has(n)) {
    try { cache.set(n, open<Block[]>(key, SEALED.lessons[n])); } catch { return null; }
  }
  return cache.get(n)!;
}

/** The full text of a lesson: null while locked or loading. */
export function useFullText(n: number): { ready: boolean; unlocked: boolean; blocks: Block[] | null } {
  const [, bump] = useState(0);
  useEffect(() => { const f = () => bump((x) => x + 1); listeners.add(f); return () => { listeners.delete(f); }; }, []);
  return { ready: loaded, unlocked: !!key, blocks: blocks(n) };
}
