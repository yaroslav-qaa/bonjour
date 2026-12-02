import { Platform } from 'react-native';
import { doneRecording, prepareToRecord } from './speech';

// Speech recognition for the exam: what did the student say in French?
// Uses the browser's recognizer. Where there is none, the exam checks only the writing.

type Alt = { transcript: string };
type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<Alt>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onaudiostart: (() => void) | null;
  onspeechend: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};
type RecCtor = new () => Rec;

function ctor(): RecCtor | null {
  if (Platform.OS !== 'web') return null;
  const w = globalThis as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const micSupported = () => !!ctor();

/**
 * denied: no microphone permission. service: the device's speech recognition is off or can't do French
 * (on iPhone it needs Dictation switched on). nothing: no words heard. failed: anything else (code says what).
 */
export type Heard = { ok: true; alts: string[] } | { ok: false; error: 'denied' | 'service' | 'nothing' | 'failed'; code?: string };

/** Listen once (call from a tap). onReady fires when the microphone is open, so the person can speak. */
let current: Rec | null = null; // the recognizer of the last word, ended before a new one starts

export function listenOnce(lang = 'fr-FR', onReady?: () => void, maxMs = 8000): { done: Promise<Heard>; stop: () => void } {
  const C = ctor();
  if (!C) return { done: Promise.resolve({ ok: false, error: 'failed', code: 'unsupported' }), stop: () => {} };
  // Safari on iPhone hears nothing from a second recognizer while the first is still open.
  if (current) { try { current.abort(); } catch { /* already ended */ } current = null; }
  prepareToRecord();
  const rec = new C();
  current = rec;
  rec.lang = lang;
  // Safari on iPhone often never marks a result final; with interim results we keep the latest guesses.
  rec.interimResults = true;
  rec.maxAlternatives = 5;
  rec.continuous = false;
  let alts: string[] = [];
  let err: Heard | null = null;
  let opened = false;
  const done = new Promise<Heard>((resolve) => {
    let settled = false;
    const finish = (h: Heard) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer); clearTimeout(hard); clearTimeout(noAudio);
      if (current === rec) current = null;
      try { rec.abort(); } catch { /* already ended */ }
      doneRecording();
      resolve(h);
    };
    const timer = setTimeout(() => { try { rec.stop(); } catch { /* already stopped */ } }, maxMs);
    // Some browsers never call onend: never leave the student waiting.
    const hard = setTimeout(() => finish(alts.length ? { ok: true, alts } : err ?? { ok: false, error: 'nothing', code: 'timeout' }), maxMs + 2500);
    // The microphone never opened: give up early so the student can try again.
    const noAudio = setTimeout(() => { if (!opened) finish({ ok: false, error: 'failed', code: 'mic-not-started' }); }, 4000);
    rec.onaudiostart = () => { opened = true; onReady?.(); };
    rec.onresult = (e) => {
      const now: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        for (let j = 0; j < r.length; j++) if (r[j]?.transcript?.trim()) now.push(r[j].transcript.trim());
      }
      if (now.length) alts = now;
    };
    rec.onspeechend = () => { try { rec.stop(); } catch { /* already stopped */ } };
    rec.onerror = (e) => {
      const code = e.error;
      err = code === 'not-allowed' ? { ok: false, error: 'denied', code }
        : code === 'service-not-allowed' || code === 'language-not-supported' ? { ok: false, error: 'service', code }
        : code === 'no-speech' || code === 'aborted' ? { ok: false, error: 'nothing', code }
        : { ok: false, error: 'failed', code };
    };
    rec.onresult = ((orig) => (e: Parameters<NonNullable<Rec['onresult']>>[0]) => { opened = true; orig?.(e); })(rec.onresult);
    // Words heard count even if an error came at the end.
    rec.onend = () => finish(alts.length ? { ok: true, alts } : err ?? { ok: false, error: 'nothing' });
    try { rec.start(); } catch (e) { finish({ ok: false, error: 'failed', code: String(e).slice(0, 60) }); }
  });
  return { done, stop: () => { try { rec.stop(); } catch { /* already stopped */ } } };
}
