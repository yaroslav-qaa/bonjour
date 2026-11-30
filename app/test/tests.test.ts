import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_TESTS, LESSONS, SECTIONS, buildTest, filled, passed, saveScore, WORDS_PER_LESSON, REVIEW_SIZE } from '../src/tests.ts';

// Small seeded generator so runs repeat.
function seeded(seed: number) {
  let s = seed;
  return () => ((s = (s * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

test('every lesson of the book has a test, plus three reviews', () => {
  assert.deepEqual(LESSONS.map((l) => l.n), Array.from({ length: 29 }, (_, i) => i + 1));
  assert.equal(ALL_TESTS.length, 32);
  assert.deepEqual(ALL_TESTS.filter((t) => t.review).map((t) => t.title), ['Révision A', 'Révision B', 'Révision C']);
  assert.equal(SECTIONS.length, 2);
});

test('lesson data is sound: answers differ from wrong options, enough words', () => {
  for (const l of LESSONS) {
    assert.ok(l.words.length >= 8, `lesson ${l.n} has ${l.words.length} words`);
    assert.ok(l.grammar.length >= 7, `lesson ${l.n} has ${l.grammar.length} grammar questions`);
    for (const q of l.grammar) {
      assert.ok(q.w.length >= 2, `${l.n}: ${q.q}`);
      assert.ok(!q.w.includes(q.a), `${l.n}: answer among wrong options in ${q.q}`);
      assert.equal(new Set(q.w).size, q.w.length, `${l.n}: duplicate options in ${q.q}`);
    }
    assert.equal(new Set(l.words.map((w) => w[0])).size, l.words.length, `lesson ${l.n} repeats a word`);
  }
});

test('a lesson test has its words both ways and all its grammar, each with unique options', () => {
  for (const t of ALL_TESTS) {
    const items = buildTest(t, seeded(t.id.length * 7));
    if (!t.review) {
      const l = LESSONS.find((x) => x.n === t.lessons[0])!;
      assert.equal(items.length, Math.min(WORDS_PER_LESSON, l.words.length) + l.grammar.length);
      assert.ok(items.some((i) => i.kind === 'fr') && items.some((i) => i.kind === 'ru'));
    } else {
      assert.equal(items.length, REVIEW_SIZE);
      assert.ok(new Set(items.map((i) => i.lesson)).size > 3);
    }
    for (const it of items) {
      assert.ok(it.options.includes(it.answer), it.prompt);
      assert.equal(new Set(it.options.map((o) => o.toLowerCase())).size, it.options.length, it.prompt);
      assert.ok(it.options.length >= 3, it.prompt);
    }
  }
});

test('filled sentences are read aloud only when the prompt is French', () => {
  assert.equal(filled('Marthe va à ___ gare.', 'la'), 'Marthe va à la gare.');
  assert.equal(filled('Je ___ partir. (сейчас уйду)', 'vais'), 'Je vais partir.');
  assert.equal(filled("Il ___ arriver. (только что)", "vient d'"), "Il vient d'arriver.");
  assert.equal(filled('le journal → les ___', 'journaux'), 'le journal → les journaux');
  assert.equal(filled('Как читается th?', '[т]'), undefined);
  assert.equal(filled('6:45 →', 'sept heures'), undefined);
});

test('the best score is kept', () => {
  let s = saveScore({}, 'l1', 10, 15, 1);
  s = saveScore(s, 'l1', 8, 15, 2);
  assert.equal(s.l1.best, 10);
  s = saveScore(s, 'l1', 13, 15, 3);
  assert.deepEqual(s.l1, { best: 13, total: 15, at: 3 });
  assert.equal(passed(s.l1), true);
  assert.equal(passed({ best: 11, total: 15, at: 0 }), false);
});
