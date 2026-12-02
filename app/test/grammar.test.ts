import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALL_TOPICS, GRAMMAR } from '../src/data/grammar.ts';
import { learned, options, saveGrammarScore } from '../src/grammar.ts';

test('grammar topics have unique ids, content and a check', () => {
  const ids = new Set(ALL_TOPICS.map((t) => t.id));
  assert.equal(ids.size, ALL_TOPICS.length);
  assert.ok(GRAMMAR.length >= 9);
  for (const t of ALL_TOPICS) {
    assert.ok(t.blocks.length >= 2, t.id);
    assert.ok(t.quiz.length >= 3, t.id);
    for (const q of t.quiz) {
      assert.ok(!q.o.includes(q.a), `${t.id}: answer is also a wrong option in "${q.q}"`);
      assert.equal(new Set(q.o).size, q.o.length, `${t.id}: repeated option in "${q.q}"`);
      const opts = options(q);
      assert.deepEqual([...opts].sort(), [q.a, ...q.o].sort());
      assert.deepEqual(options(q), opts, 'options keep their order');
    }
    for (const b of t.blocks) if (b.k === 'timeline') for (const m of b.marks) assert.ok(m.at >= 0 && m.at <= 1, t.id);
  }
});

test('no emoji in grammar texts', () => {
  const text = JSON.stringify(GRAMMAR);
  assert.ok(!/\p{Extended_Pictographic}/u.test(text));
});

test('grammar score keeps the best result', () => {
  let s = saveGrammarScore({}, 'a', 2, 3);
  assert.equal(learned(s.a), false);
  s = saveGrammarScore(s, 'a', 3, 3);
  assert.equal(learned(s.a), true);
  assert.equal(saveGrammarScore(s, 'a', 1, 3), s);
});

test('every French line on the grammar pages has a recording', async () => {
  const { readFileSync } = await import('node:fs');
  const { audioKey } = await import('../src/say.ts');
  const { grammarSpoken } = await import('../src/grammar.ts');
  const have = new Set<string>(JSON.parse(readFileSync(new URL('../src/data/audio.json', import.meta.url), 'utf8')));
  assert.deepEqual(grammarSpoken(GRAMMAR).filter((t) => !have.has(audioKey(t))), []);
});
