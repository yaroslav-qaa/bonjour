import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveKey, keyCheck, open, parseSource, seal, spokenBlocks, toB64 } from '../src/sealed.ts';
import { SEALED } from '../src/data/bookSealed.ts';

test('the source format becomes blocks', () => {
  const b = parseSource('# Звук\n## Под\nТекст\n> Marthe va. | Марта идёт.\n- la gare | вокзал\n! a | b\n// note\n');
  assert.deepEqual(b.map((x) => x.t), ['h', 'h2', 'p', 'fr', 'w', 'row']);
  assert.deepEqual(spokenBlocks(b), ['Marthe va.', 'la gare']);
});

test('sealed text opens only with the right password', () => {
  const salt = toB64(new Uint8Array(16).fill(7));
  const key = deriveKey('secret', salt, 1000);
  const box = seal(key, [{ t: 'p', s: 'bonjour' }], new Uint8Array(12).fill(1));
  assert.deepEqual(open(key, box), [{ t: 'p', s: 'bonjour' }]);
  const wrong = deriveKey('other', salt, 1000);
  assert.notEqual(keyCheck(wrong), keyCheck(key));
  assert.throws(() => open(wrong, box));
});

test('the shipped book is encrypted, not plain text', () => {
  for (const box of Object.values(SEALED.lessons)) assert.ok(!/Agathe|Marthe|Гласный/.test(box));
});
