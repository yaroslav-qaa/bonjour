// The full text of the textbook ships encrypted (the site and the repository are public, the book is for
// Yaroslav's own use). scripts/book-seal.ts writes src/data/bookSealed.ts from the plain source, which is kept
// outside the repository; the app unlocks it with the password typed once per device. Pure, no React Native.
import { gcm } from '@noble/ciphers/aes.js';
import { pbkdf2 } from '@noble/hashes/pbkdf2.js';
import { sha256 } from '@noble/hashes/sha2.js';

/** One block of a lesson's full text. */
export type Block =
  | { t: 'h'; s: string } // section heading
  | { t: 'h2'; s: string } // sub-heading
  | { t: 'p'; s: string } // paragraph
  | { t: 'fr'; fr: string; ru?: string } // a French line to hear, with its translation
  | { t: 'w'; fr: string; ru: string } // a word of a vocabulary list
  | { t: 'row'; c: string[] }; // a row of a table

export type Sealed = { v: 1; salt: string; iter: number; check: string; lessons: Record<number, string> };

const enc = new TextEncoder();
const dec = new TextDecoder();

export function toB64(b: Uint8Array): string {
  let s = '';
  for (let i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
  return btoa(s);
}
export function fromB64(s: string): Uint8Array {
  const bin = atob(s);
  const b = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) b[i] = bin.charCodeAt(i);
  return b;
}
export const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export const fromHex = (h: string) => new Uint8Array((h.match(/../g) ?? []).map((x) => parseInt(x, 16)));

/** The key for a password (slow on purpose, done once when unlocking). */
export function deriveKey(password: string, salt: string, iter: number): Uint8Array {
  return pbkdf2(sha256, enc.encode(password.trim()), fromB64(salt), { c: iter, dkLen: 32 });
}

/** A short fingerprint of the key, to tell a wrong password at once. */
export const keyCheck = (key: Uint8Array) => toB64(sha256(key).slice(0, 8));

export function seal(key: Uint8Array, data: unknown, nonce: Uint8Array): string {
  const ct = gcm(key, nonce).encrypt(enc.encode(JSON.stringify(data)));
  const out = new Uint8Array(nonce.length + ct.length);
  out.set(nonce);
  out.set(ct, nonce.length);
  return toB64(out);
}

export function open<T>(key: Uint8Array, box: string): T {
  const b = fromB64(box);
  return JSON.parse(dec.decode(gcm(key, b.slice(0, 12)).decrypt(b.slice(12)))) as T;
}

/** The plain source of one lesson: "# heading", "## sub-heading", "> French | Russian", "- word | translation",
 *  "! cell | cell" for a table row, anything else is a paragraph. Empty lines and "//" comments are skipped. */
export function parseSource(src: string): Block[] {
  const out: Block[] = [];
  for (const raw of src.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('//')) continue;
    const pair = (s: string) => {
      const i = s.indexOf(' | ');
      return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + 3).trim()];
    };
    if (line.startsWith('## ')) out.push({ t: 'h2', s: line.slice(3) });
    else if (line.startsWith('# ')) out.push({ t: 'h', s: line.slice(2) });
    else if (line.startsWith('> ')) {
      const [fr, ru] = pair(line.slice(2));
      out.push(ru ? { t: 'fr', fr, ru } : { t: 'fr', fr });
    } else if (line.startsWith('- ')) {
      const [fr, ru] = pair(line.slice(2));
      out.push({ t: 'w', fr, ru });
    } else if (line.startsWith('! ')) out.push({ t: 'row', c: raw.trim().slice(1).split('|').map((x) => x.trim()) });
    else out.push({ t: 'p', s: line });
  }
  return out;
}

/** French lines of a lesson that are read aloud. */
export const spokenBlocks = (blocks: Block[]) => blocks.flatMap((b) => (b.t === 'fr' || b.t === 'w' ? [b.fr] : []));
