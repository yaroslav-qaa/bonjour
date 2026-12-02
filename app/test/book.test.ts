import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOOK, CONTENTS, PAGES, checkTyped, scrambled } from '../src/book.ts';

test('every lesson of the book has a page, a test and its place in the contents', () => {
  assert.deepEqual(BOOK.map((b) => b.n), Array.from({ length: 29 }, (_, i) => i + 1));
  assert.ok(PAGES.every((p) => p.book && p.test));
  const titles = CONTENTS.flatMap((s) => s.entries.map((e) => (e.kind === 'review' ? e.test.title : 'L' + e.page.lesson.n)));
  assert.equal(titles.length, 32);
  assert.equal(titles[16], 'Révision A');
  assert.equal(titles[titles.length - 1], 'Révision C');
});

test('pages are complete: rules, a text and exercises with sound items', () => {
  for (const b of BOOK) {
    assert.ok(b.rules.length >= 2, `lesson ${b.n} rules`);
    assert.ok(b.text.lines.length >= 3, `lesson ${b.n} text`);
    assert.ok(b.exercises.length >= 2, `lesson ${b.n} exercises`);
    assert.ok(b.n === 1 || b.exercises.some((x) => x.kind === 'order'), `lesson ${b.n} has a sentence to build`);
    for (const x of b.exercises) {
      assert.ok(x.items.length >= 2, `lesson ${b.n}: ${x.title}`);
      if (x.kind === 'choose') for (const q of x.items) assert.ok(!q.w.includes(q.a) && q.w.length >= 1, `${b.n}: ${q.q}`);
      if (x.kind === 'type') for (const q of x.items) assert.ok(q.q.includes('___') && q.a, `${b.n}: ${q.q}`);
      if (x.kind === 'order') for (const q of x.items) assert.ok(q.fr.split(' ').length >= 3, `${b.n}: ${q.fr}`);
    }
  }
});

test('typed answers accept variants and point out accents', () => {
  assert.equal(checkTyped("n'est pas", "n'est pas"), 'exact');
  assert.equal(checkTyped("n'est pas", 'n’est pas'), 'exact');
  assert.equal(checkTyped('ne pas|ne ... pas', 'ne ... pas'), 'exact');
  assert.equal(checkTyped('achète', 'achete'), 'accents');
  assert.equal(checkTyped('dix-huit', 'dix huit'), 'exact');
  assert.equal(checkTyped('vais', 'va'), 'wrong');
});

test('scrambled words are a stable shuffle that is never already solved', () => {
  const fr = 'Marthe va à la gare';
  const s = scrambled(fr);
  assert.deepEqual([...s].sort(), fr.split(' ').sort());
  assert.notEqual(s.join(' '), fr);
  assert.deepEqual(scrambled(fr), s);
});
