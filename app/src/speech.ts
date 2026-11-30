import * as Speech from 'expo-speech';

/** Text the French voice should read: "Enchanté(e)" -> "Enchanté", "A / B" -> "A, B". */
export function speakable(fr: string): string {
  return fr
    .replace(/\((e|le|ne|te|se|s|x)\)/gi, '')
    .replace(/[()]/g, '')
    .replace(/\s+\/\s+/g, ', ')
    .replace(/\.\.\./g, '')
    .trim();
}

export function sayFrench(fr: string) {
  Speech.stop();
  Speech.speak(speakable(fr), { language: 'fr-FR', rate: 0.85 });
}
