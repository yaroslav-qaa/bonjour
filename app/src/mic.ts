import { Platform } from 'react-native';
import { prepareToRecord, speakCue } from './speech';

// Speech recognition for the exam: what did the student say in French?
// Uses the browser's recognizer. Where there is none, the exam checks only the writing.
//
// Safari on iPhone (WebKit bug 321436): after the first recognition, later ones open the microphone
// but never hear anything. What keeps every recognition working there:
// - a recognition is never cut with stop() or abort(): it ends by itself (continuous = false);
// - the next one starts only after the last one has ended;
// - the device voice says a short phrase first, and listening starts shortly after it ends;
// - the page's audio session is "auto", not "play-and-record".

type Alt = { transcript: string };
type Rec = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<ArrayLike<Alt>> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  start: () => void; stop: () => void; abort: () => void;
};
type RecCtor = new () => Rec;

function ctor(): RecCtor | null {
  if (Platform.OS !== 'web') return null;
  const w = globalThis as unknown as { SpeechRecognition?: RecCtor; webkitSpeechRecognition?: RecCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export const micSupported = () => !!ctor();

/** iPhone and iPad (every browser there is Safari inside). */
function appleMobile(): boolean {
  if (typeof navigator === 'undefined') return false;
  const n = navigator as Navigator & { maxTouchPoints?: number };
  return /iPhone|iPad|iPod/.test(n.userAgent) || (n.platform === 'MacIntel' && (n.maxTouchPoints ?? 0) > 1);
}

/**
 * denied: no microphone permission. service: the device's speech recognition is off or can't do French
 * (on iPhone it needs Dictation switched on). nothing: no words heard. failed: anything else (code says what).
 * trail: what the recognizer reported, shown when something went wrong.
 */
export type Heard = ({ ok: true; alts: string[] } | { ok: false; error: 'denied' | 'service' | 'nothing' | 'failed'; code?: string }) & { trail?: string };

// The recognizer of the last word until it has ended by itself.
let live: Rec | null = null;
let liveEnded: Promise<void> = Promise.resolve();

const CUE = 'Скажите по-французски';
const AFTER_CUE = 400; // ms between the end of the phrase and listening

/**
 * Listen once (call from a tap). onReady fires when the microphone is open, so the person can speak.
 * stop() ends the wait with what was heard so far; the recognizer itself is left to end by itself.
 */
export function listenOnce(lang = 'fr-FR', onReady?: () => void, maxMs = 8000): { done: Promise<Heard>; stop: () => void } {
  const C = ctor();
  if (!C) return { done: Promise.resolve({ ok: false, error: 'failed', code: 'unsupported' }), stop: () => {} };
  const t0 = Date.now();
  const trail: string[] = [];
  const note = (s: string) => trail.push(s + '@' + ((Date.now() - t0) / 1000).toFixed(1));
  let alts: string[] = [];
  let err: Heard | null = null;
  let opened = false;
  let settled = false;
  const timers: ReturnType<typeof setTimeout>[] = [];
  let resolveDone: (h: Heard) => void = () => {};
  const done = new Promise<Heard>((r) => { resolveDone = r; });
  const heard = (): Heard => (alts.length ? { ok: true, alts } : err ?? { ok: false, error: 'nothing' });
  const finish = (h: Heard) => {
    if (settled) return;
    settled = true;
    timers.forEach(clearTimeout);
    resolveDone({ ...h, trail: trail.join(' ') });
  };

  const begin = () => {
    if (settled) return;
    const rec = new C();
    let endedNow: () => void = () => {};
    live = rec;
    liveEnded = new Promise<void>((r) => { endedNow = r; });
    rec.lang = lang;
    // Safari on iPhone often never marks a result final; with interim results we keep the latest guesses.
    rec.interimResults = true;
    rec.maxAlternatives = 5;
    rec.continuous = false;
    rec.onstart = () => note('start');
    rec.onaudiostart = () => { note('audio'); opened = true; onReady?.(); };
    rec.onsoundstart = () => note('sound');
    rec.onspeechstart = () => note('speech');
    rec.onresult = (e) => {
      opened = true;
      const now: string[] = [];
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        for (let j = 0; j < r.length; j++) if (r[j]?.transcript?.trim()) now.push(r[j].transcript.trim());
      }
      if (!now.length) return;
      if (!alts.length) note('result');
      alts = now;
      // Words came: don't keep the student waiting for the recognizer to finish.
      timers.push(setTimeout(() => finish(heard()), 1500));
    };
    rec.onerror = (e) => {
      const code = e.error;
      note('error:' + code);
      err = code === 'not-allowed' ? { ok: false, error: 'denied', code }
        : code === 'service-not-allowed' || code === 'language-not-supported' ? { ok: false, error: 'service', code }
        : code === 'no-speech' || code === 'aborted' ? { ok: false, error: 'nothing', code }
        : { ok: false, error: 'failed', code };
    };
    rec.onend = () => {
      note('end');
      if (live === rec) live = null;
      endedNow();
      finish(heard()); // words heard count even if an error came at the end
    };
    // Never cut the recognizer: only stop waiting for it.
    timers.push(setTimeout(() => { if (alts.length) finish(heard()); }, maxMs));
    timers.push(setTimeout(() => finish(alts.length ? heard() : err ?? { ok: false, error: 'nothing', code: 'no-end' }), maxMs + 4000));
    timers.push(setTimeout(() => { if (!opened) finish({ ok: false, error: 'failed', code: 'mic-not-started' }); }, 5000));
    note('go');
    try { rec.start(); } catch (e) {
      if (live === rec) live = null;
      endedNow();
      finish({ ok: false, error: 'failed', code: String(e).slice(0, 60) });
    }
  };

  const cueThenListen = () => {
    if (settled) return;
    if (!appleMobile()) { begin(); return; }
    speakCue(CUE, () => { note('cue'); timers.push(setTimeout(begin, AFTER_CUE)); });
  };

  prepareToRecord();
  if (!live) cueThenListen(); // usual case: still inside the tap
  else {
    // The last word's recognizer is still running: wait for it to end by itself.
    note('wait');
    const waitFor = liveEnded;
    Promise.race([waitFor, new Promise((r) => setTimeout(r, 4000))]).then(() => { live = null; cueThenListen(); });
  }

  return { done, stop: () => { if (alts.length) finish(heard()); } };
}
