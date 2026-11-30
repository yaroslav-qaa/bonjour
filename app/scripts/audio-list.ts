// Lists every preset text that needs a recording, as JSON [{ key, text }], for scripts/make_audio.py.
// Run: node scripts/audio-list.ts > /tmp/audio-list.json
import { readFileSync } from 'node:fs';
import { audioKey, speakable } from '../src/say.ts';

type Set = { cards: { fr: string }[] };
const sets: Set[] = [
  ...JSON.parse(readFileSync(new URL('../src/data/cards.json', import.meta.url), 'utf8')),
  ...JSON.parse(readFileSync(new URL('../src/data/extra.json', import.meta.url), 'utf8')),
];
const seen = new Map<string, string>();
for (const s of sets) for (const c of s.cards) {
  const key = audioKey(c.fr);
  const text = speakable(c.fr);
  if (seen.has(key) && seen.get(key) !== text) throw new Error('hash clash: ' + text + ' / ' + seen.get(key));
  seen.set(key, text);
}
process.stdout.write(JSON.stringify([...seen].map(([key, text]) => ({ key, text })), null, 1) + '\n');
