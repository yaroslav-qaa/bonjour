import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { audioKey, russianSpeakable, speakable } from '../src/say.ts';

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
    .flatMap((c) => [c.fr, ...c.fr.split(/\s+\/\s+/)])
    .filter((fr) => !have.has(audioKey(fr)));
  assert.deepEqual(missing, []);
});

test('every text a lesson test reads has a recording', async () => {
  const { spokenTexts } = await import('../src/tests.ts');
  const have = new Set<string>(JSON.parse(readFileSync(new URL('../src/data/audio.json', import.meta.url), 'utf8')));
  assert.deepEqual(spokenTexts().filter((t) => !have.has(audioKey(t))), []);
});

test('russianSpeakable leaves out notes in brackets', () => {
  assert.equal(russianSpeakable('Они (м.р. или смешанная группа)'), 'Они');
  assert.equal(russianSpeakable('Вежливый(-ая)'), 'Вежливый');
  assert.equal(russianSpeakable('Кафе / Кофе'), 'Кафе, Кофе');
});
