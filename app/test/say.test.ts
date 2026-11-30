import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { audioKey, speakable } from '../src/say.ts';

test('speakable drops feminine marks, joins parts and squeezes spaces', () => {
  assert.equal(speakable('Enchanté(e)'), 'Enchanté');
  assert.equal(speakable('Le jus (d\'orange)'), 'Le jus d\'orange');
  assert.equal(speakable('Je suis de... / J\'habite à...'), 'Je suis de, J\'habite à');
});

test('audioKey is stable and ignores what speakable ignores', () => {
  assert.match(audioKey('Bonjour'), /^[0-9a-f]{8}$/);
  assert.equal(audioKey('Bonjour'), audioKey(' Bonjour '));
  assert.equal(audioKey('Vert(e)'), audioKey('Vert'));
  assert.notEqual(audioKey('Le'), audioKey('La'));
});

test('every preset word has a recording', () => {
  const read = (f: string) => JSON.parse(readFileSync(new URL('../src/data/' + f, import.meta.url), 'utf8'));
  const have = new Set<string>(read('audio.json'));
  const missing = [...read('cards.json'), ...read('extra.json')]
    .flatMap((s: { cards: { fr: string }[] }) => s.cards)
    .filter((c) => !have.has(audioKey(c.fr)))
    .map((c) => c.fr);
  assert.deepEqual(missing, []);
});
