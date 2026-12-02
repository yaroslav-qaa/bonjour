import { Platform } from 'react-native';

// Speech recognition for the exam: what did the student say in French?
// Uses the browser's recognizer (Chrome, Safari, Edge). Where there is none, the exam checks only the writing.

type Alt = { transcript: string };
type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<Alt>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};
type RecCtor = new () => Rec;

function ctor(): RecCtor | null {
  if (Platform.OS !== 'web') return null;
  const w = globalThis as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const micSupported = () => !!ctor();

export type Heard = { ok: true; alts: string[] } | { ok: false; error: 'denied' | 'nothing' | 'failed' };

/** Listen once (call from a tap). Resolves with the recognizer's guesses, or why nothing came. */
export function listenOnce(lang = 'fr-FR', maxMs = 6000): { done: Promise<Heard>; stop: () => void } {
  const C = ctor();
  if (!C) return { done: Promise.resolve({ ok: false, error: 'failed' }), stop: () => {} };
  const rec = new C();
  rec.lang = lang;
  rec.interimResults = false;
  rec.maxAlternatives = 5;
  rec.continuous = false;
  let result: Heard | null = null;
  const done = new Promise<Heard>((resolve) => {
    const timer = setTimeout(() => { try { rec.stop(); } catch { /* already stopped */ } }, maxMs);
    rec.onresult = (e) => {
      const alts: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        for (let j = 0; j < r.length; j++) if (r[j]?.transcript) alts.push(r[j].transcript);
      }
      result = alts.length ? { ok: true, alts } : { ok: false, error: 'nothing' };
    };
    rec.onerror = (e) => {
      result = { ok: false, error: e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied' : e.error === 'no-speech' ? 'nothing' : 'failed' };
    };
    rec.onend = () => { clearTimeout(timer); resolve(result ?? { ok: false, error: 'nothing' }); };
    try { rec.start(); } catch { clearTimeout(timer); resolve({ ok: false, error: 'failed' }); }
  });
  return { done, stop: () => { try { rec.stop(); } catch { /* already stopped */ } } };
}
