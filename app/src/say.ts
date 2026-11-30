// Pure helpers for French audio, shared by the app and scripts/audio.ts (no React Native imports here).

/** Text the French voice should read: "Enchanté(e)" -> "Enchanté", "A / B" -> "A, B". */
export function speakable(fr: string): string {
  return fr
    .replace(/\((e|le|ne|te|se|s|x)\)/gi, '')
    .replace(/[()]/g, '')
    .replace(/\s+\/\s+/g, ', ')
    .replace(/\.\.\./g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Bump when the recorded voice changes, so phones fetch the new files instead of cached ones. */
export const AUDIO_VERSION = 1;

/** File name (without .mp3) of the recorded audio for a text, a short FNV-1a hash. */
export function audioKey(fr: string): string {
  const text = AUDIO_VERSION + '|' + speakable(fr).normalize('NFC');
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h.toString(16).padStart(8, '0');
}

/** Russian text for the voice: notes in brackets are not read ("Они (м.р.)" -> "Они", "Вежливый(-ая)" -> "Вежливый"). */
export function russianSpeakable(ru: string): string {
  return speakable(ru.replace(/\s*\([^)]*\)/g, ''));
}
