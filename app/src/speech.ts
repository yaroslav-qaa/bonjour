import { setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { tell } from './dialog';
import { russianSpeakable, speakable } from './say';
import { fetched, RECORDED, voiceKey } from './voices';

export { speakable } from './say';

// In the browser the speech engine is used directly, so that:
// - a French voice is chosen explicitly (otherwise some browsers read with the default English voice);
// - speaking starts right inside the tap (iPhone Safari stays silent otherwise);
// - on iPhone the sound plays even with the ring/silent switch on (Audio Session API, Safari 17+).
type WebSpeech = {
  getVoices: () => { name: string; lang: string; localService?: boolean; default?: boolean }[];
  speak: (u: unknown) => void;
  cancel: () => void;
  resume?: () => void;
  speaking?: boolean;
  pending?: boolean;
  addEventListener?: (type: string, fn: () => void) => void;
};
const web = Platform.OS === 'web' && typeof window !== 'undefined' ? (window as unknown as { speechSynthesis?: WebSpeech }).speechSynthesis : undefined;
// On iPhone, speech is muted by the ring/silent switch unless the app's audio is set to play anyway.
if (Platform.OS !== 'web') setAudioModeAsync({ playsInSilentMode: true }).catch(() => {});
type Voice = ReturnType<WebSpeech['getVoices']>[number];
let frVoice: Voice | undefined;
let ruVoice: Voice | undefined;

function best(lang: 'fr' | 'ru'): Voice | undefined {
  if (!web) return;
  const all = web.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith(lang));
  const rank = (v: Voice) =>
    (v.lang.toLowerCase().replace('_', '-') === lang + '-' + lang ? 4 : 0) + (/google|thomas|amélie|amelie|audrey|milena|natural|online|premium|enhanced/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
  return all.sort((x, y) => rank(y) - rank(x))[0];
}
function pickVoice() {
  frVoice = best('fr');
  ruVoice = best('ru');
}
if (web) {
  pickVoice();
  web.addEventListener?.('voiceschanged', pickVoice);
}

/** True when this device can speak French at all (false only in a browser without a French voice). */
export function canSpeakFrench(): boolean {
  if (!web) return true;
  if (!frVoice) pickVoice();
  return !!frVoice || web.getVoices().length === 0; // voices may still be loading
}

// Preset words have recorded audio (public/audio, made by scripts/make_audio.py); imported words get theirs
// from the import service (voices.ts). It plays through one <audio> element, which on iPhone also sounds
// with the silent switch on and needs no device voice.
let player: HTMLAudioElement | undefined;

/** Plays the recorded file for this text if there is one; false means use the device voice. */
function playRecorded(fr: string, slow: boolean, lang: 'fr' | 'ru' = 'fr'): boolean {
  const key = voiceKey(fr, lang);
  const src = RECORDED.has(key) ? 'audio/' + key + '.mp3' : fetched.get(key);
  if (!src || typeof Audio === 'undefined') return false;
  if (web?.speaking) web.cancel();
  const a = player ?? (player = new Audio());
  a.pause();
  a.src = src;
  a.defaultPlaybackRate = a.playbackRate = slow ? 0.7 : 1;
  (a as unknown as { preservesPitch?: boolean }).preservesPitch = true;
  a.play().catch(() => (lang === 'ru' ? sayRussian(fr, slow, true) : sayWithVoice(fr, slow)));
  return true;
}

/** Say a French word or phrase; slow is for dictation. */
export function sayFrench(fr: string, slow = false) {
  const text = speakable(fr);
  if (!web) {
    Speech.stop();
    Speech.speak(text, { language: 'fr-FR', rate: slow ? 0.5 : 0.85 });
    return;
  }
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (session && session.type !== 'playback') session.type = 'playback';
  if (playRecorded(fr, slow)) return;
  sayWithVoice(fr, slow);
}

function sayWithVoice(fr: string, slow: boolean) {
  if (!web) return;
  const text = speakable(fr);
  if (!frVoice) pickVoice();
  if (!canSpeakFrench()) { tell('Нет французского голоса', 'Добавьте французский голос в настройках устройства.'); return; }
  if (web.speaking || web.pending) web.cancel();
  const Utterance = (window as unknown as { SpeechSynthesisUtterance: new (t: string) => Record<string, unknown> }).SpeechSynthesisUtterance;
  const u = new Utterance(text);
  u.lang = frVoice?.lang ?? 'fr-FR';
  try { if (frVoice) u.voice = frVoice; } catch { /* keep just the language */ }
  u.rate = slow ? 0.6 : 0.9;
  web.resume?.(); // Chrome can get stuck in a paused state
  web.speak(u);
}

/** Say a Russian word (dictation from Russian): fetched Google audio when there is some, else the device voice. */
export function sayRussian(ru: string, slow = false, voiceOnly = false) {
  const text = russianSpeakable(ru);
  if (!web) {
    Speech.stop();
    Speech.speak(text, { language: 'ru-RU', rate: slow ? 0.6 : 0.95 });
    return;
  }
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (session && session.type !== 'playback') session.type = 'playback';
  if (!voiceOnly && playRecorded(ru, slow, 'ru')) return;
  if (!ruVoice) pickVoice();
  if (web.speaking || web.pending) web.cancel();
  const Utterance = (window as unknown as { SpeechSynthesisUtterance: new (t: string) => Record<string, unknown> }).SpeechSynthesisUtterance;
  const u = new Utterance(text);
  u.lang = ruVoice?.lang ?? 'ru-RU';
  try { if (ruVoice) u.voice = ruVoice; } catch { /* keep just the language */ }
  u.rate = slow ? 0.7 : 0.95;
  web.resume?.();
  web.speak(u);
}

// ---- Listening to a whole set: French, Russian, pause, next word ----

export type Clip = { text: string; lang: 'fr' | 'ru' };

/** Plays one clip and resolves when it has finished (or failed). */
function playClip(clip: Clip, stopped: () => boolean): Promise<void> {
  return new Promise((done) => {
    const finish = () => done();
    if (!web) {
      Speech.speak(clip.lang === 'ru' ? russianSpeakable(clip.text) : speakable(clip.text), {
        language: clip.lang === 'ru' ? 'ru-RU' : 'fr-FR', rate: clip.lang === 'ru' ? 0.95 : 0.85,
        onDone: finish, onStopped: finish, onError: finish,
      });
      return;
    }
    const key = voiceKey(clip.text, clip.lang);
    const src = RECORDED.has(key) ? 'audio/' + key + '.mp3' : fetched.get(key);
    if (src && typeof Audio !== 'undefined') {
      const a = player ?? (player = new Audio());
      a.pause();
      a.src = src;
      a.defaultPlaybackRate = a.playbackRate = 1;
      a.onended = finish;
      a.onerror = finish;
      a.play().catch(finish);
      return;
    }
    // No recording: the device voice, with a time limit in case it never reports the end.
    const text = clip.lang === 'ru' ? russianSpeakable(clip.text) : speakable(clip.text);
    const v = clip.lang === 'ru' ? ruVoice : frVoice;
    const Utterance = (window as unknown as { SpeechSynthesisUtterance: new (t: string) => Record<string, unknown> }).SpeechSynthesisUtterance;
    const u = new Utterance(text);
    u.lang = v?.lang ?? (clip.lang === 'ru' ? 'ru-RU' : 'fr-FR');
    try { if (v) u.voice = v; } catch { /* keep just the language */ }
    u.rate = clip.lang === 'ru' ? 0.95 : 0.9;
    const limit = setTimeout(finish, 1500 + text.length * 150);
    u.onend = u.onerror = () => { clearTimeout(limit); finish(); };
    if (stopped()) return finish();
    web.speak(u);
  });
}

/**
 * Plays the clips one after another with a pause after each (pauseAfter(i) ms).
 * The first clip starts at once, so call it from a tap. Returns stop().
 */
export function playClips(clips: Clip[], opts: { pauseAfter: (i: number) => number; onClip: (i: number) => void; onDone: () => void; ready?: (i: number) => Promise<unknown> | undefined }): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const session = Platform.OS === 'web' ? (navigator as unknown as { audioSession?: { type: string } }).audioSession : undefined;
  if (session && session.type !== 'playback') session.type = 'playback';
  const run = async (i: number) => {
    if (stopped) return;
    if (i >= clips.length) { opts.onDone(); return; }
    const wait = opts.ready?.(i); // e.g. Russian audio still being fetched
    if (wait) await wait.catch(() => {});
    if (stopped) return;
    opts.onClip(i);
    await playClip(clips[i], () => stopped);
    if (stopped) return;
    timer = setTimeout(() => run(i + 1), opts.pauseAfter(i));
  };
  run(0);
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
    player?.pause();
    if (web && (web.speaking || web.pending)) web.cancel();
    if (!web) Speech.stop();
  };
}

/**
 * Before the microphone is used (exam): stop any sound and give the audio back to Safari.
 * "playback" (set for words) gives the microphone silence, and "play-and-record" makes later
 * recognitions deaf on newer iPhones, so the page goes back to "auto".
 */
export function prepareToRecord() {
  if (!web) return;
  if (player) {
    // Let go of the last word's audio completely, or iPhone keeps the audio route for playback.
    player.pause();
    player.removeAttribute('src');
    try { player.load(); } catch { /* nothing loaded */ }
  }
  if (web.speaking || web.pending) web.cancel();
  setSession('auto');
}

/**
 * Says a short phrase with the device voice and calls onEnd when it has finished (or after a time limit).
 * Safari on iPhone hears nothing in a second recognition unless the device voice spoke just before it.
 */
export function speakCue(text: string, onEnd: () => void) {
  if (!web) { onEnd(); return; }
  let ended = false;
  const end = () => { if (ended) return; ended = true; clearTimeout(limit); onEnd(); };
  const limit = setTimeout(end, 1500 + text.length * 120);
  try {
    if (!ruVoice) pickVoice();
    const Utterance = (window as unknown as { SpeechSynthesisUtterance: new (t: string) => Record<string, unknown> }).SpeechSynthesisUtterance;
    const u = new Utterance(text);
    u.lang = ruVoice?.lang ?? 'ru-RU';
    try { if (ruVoice) u.voice = ruVoice; } catch { /* keep just the language */ }
    u.rate = 1.05;
    u.onend = u.onerror = end;
    web.resume?.();
    web.speak(u);
  } catch { end(); }
}

function setSession(type: string) {
  const session = (navigator as unknown as { audioSession?: { type: string } }).audioSession;
  if (session) { try { session.type = type; } catch { /* older Safari */ } }
}
