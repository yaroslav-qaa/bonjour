// Lists every lesson-test text that needs a recording, as JSON [{ key, text }], for scripts/make_audio.py.
// Run: node scripts/audio-list.ts > /tmp/audio-list.json
import { audioKey, speakable } from '../src/say.ts';
import { spokenTexts } from '../src/tests.ts';
import { GRAMMAR } from '../src/data/grammar.ts';
import { grammarSpoken } from '../src/grammar.ts';
import { bookTexts } from '../src/book.ts';

const seen = new Map<string, string>();
// Lesson tests, grammar pages and textbook pages; the student's own words get audio from the import service.
const texts = [...spokenTexts(), ...grammarSpoken(GRAMMAR), ...bookTexts()];
for (const fr of texts) {
  const key = audioKey(fr);
  const text = speakable(fr);
  if (seen.has(key) && seen.get(key) !== text) throw new Error('hash clash: ' + text + ' / ' + seen.get(key));
  seen.set(key, text);
}
process.stdout.write(JSON.stringify([...seen].map(([key, text]) => ({ key, text })), null, 1) + '\n');
