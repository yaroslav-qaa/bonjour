import { setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { Platform } from 'react-native';
import { tell } from './dialog';
import { audioKey, speakable } from './say';
import { fetched, RECORDED } from './voices';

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
let frVoice: ReturnType<WebSpeech['getVoices']>[number] | undefined;

function pickVoice() {
  if (!web) return;
  const fr = web.getVoices().filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('fr'));
  const rank = (v: (typeof fr)[number]) =>
    (v.lang.toLowerCase().replace('_', '-') === 'fr-fr' ? 4 : 0) + (/google|thomas|amélie|amelie|audrey|natural|online|premium|enhanced/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
  frVoice = fr.sort((a, b) => rank(b) - rank(a))[0];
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
function playRecorded(fr: string, slow: boolean): boolean {
  const key = audioKey(fr);
  const src = RECORDED.has(key) ? 'audio/' + key + '.mp3' : fetched.get(key);
  if (!src || typeof Audio === 'undefined') return false;
  if (web?.speaking) web.cancel();
  const a = player ?? (player = new Audio());
  a.pause();
  a.src = src;
  a.defaultPlaybackRate = a.playbackRate = slow ? 0.7 : 1;
  (a as unknown as { preservesPitch?: boolean }).preservesPitch = true;
  a.play().catch(() => sayWithVoice(fr, slow));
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
