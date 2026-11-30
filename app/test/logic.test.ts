import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  answer, bestStreak, buildSession, reminderPlan, checkWriting, cleanImported, dayKey, isDue, keyOf, plural, streak, trackDay, writeItems,
  type Days, type Progress, type StudyCard,
} from '../src/logic.ts';

const DAY = 864e5;
const card = (fr: string, ru: string, set = '1'): StudyCard => ({ fr, ru, set });

test('answer moves up one step and resets on a miss', () => {
  const c = card('Oui', 'Да');
  let p: Progress = {};
  p[keyOf(c)] = answer(p, c, true, 1);
  assert.equal(p[keyOf(c)].b, 1);
  p[keyOf(c)] = answer(p, c, true, 2);
  p[keyOf(c)] = answer(p, c, true, 3);
  assert.equal(p[keyOf(c)].b, 3);
  p[keyOf(c)] = answer(p, c, false, 4);
  assert.equal(p[keyOf(c)].b, 0);
});

test('learned words come back for review after their interval', () => {
  const c = card('Non', 'Нет');
  const p: Progress = { [keyOf(c)]: { b: 3, t: 0 } };
  assert.equal(isDue(p, c, 1 * DAY), false);
  assert.equal(isDue(p, c, 2 * DAY), true);
  p[keyOf(c)] = { b: 1, t: 0 };
  assert.equal(isDue(p, c, 100 * DAY), false); // still learning, not a review
});

test('session puts due reviews and weak words first, new words after', () => {
  const due = card('a', '1'), weak = card('b', '2'), fresh = card('c', '3'), known = card('d', '4');
  const p: Progress = {
    [keyOf(due)]: { b: 3, t: 0 },
    [keyOf(weak)]: { b: 0, t: 0 },
    [keyOf(known)]: { b: 4, t: 9 * DAY },
  };
  const q = buildSession([fresh, known, weak, due], p, 3, 10 * DAY);
  assert.deepEqual(q.map((c) => c.fr), ['a', 'b', 'c']);
  const all = buildSession([fresh, known, weak, due], p, 10, 10 * DAY);
  assert.equal(all.length, 4);
  assert.equal(all[3].fr, 'd');
});

test('day tracking, streak and best streak', () => {
  const now = new Date('2026-11-30T10:00:00');
  let days: Days = {};
  days = trackDay(days, 2, 3, now);
  days = trackDay(days, 0, 1, now);
  assert.deepEqual(days[dayKey(now)], { l: 1, a: 2 });
  days = { '2026-11-27': { l: 25, a: 30 }, '2026-11-28': { l: 25, a: 30 }, '2026-11-29': { l: 30, a: 40 }, '2026-11-30': { l: 3, a: 5 } };
  assert.equal(streak(days, 25, now), 3); // today not met yet, streak still alive
  days['2026-11-30'].l = 25;
  assert.equal(streak(days, 25, now), 4);
  assert.equal(bestStreak(days, 25), 4);
  days['2026-11-29'].l = 1;
  assert.equal(streak(days, 25, now), 1);
});

test('plural forms', () => {
  assert.equal(plural(1, 'день', 'дня', 'дней'), '1 день');
  assert.equal(plural(3, 'день', 'дня', 'дней'), '3 дня');
  assert.equal(plural(11, 'день', 'дня', 'дней'), '11 дней');
  assert.equal(plural(22, 'день', 'дня', 'дней'), '22 дня');
});

test('writing check: accents, optional endings and alternatives', () => {
  assert.equal(checkWriting('Enchanté(e)', 'enchantée'), 'exact');
  assert.equal(checkWriting('Enchanté(e)', 'enchante'), 'accents');
  assert.equal(checkWriting("S'il vous plaît", 's’il vous plait!'), 'accents');
  assert.equal(checkWriting('Que ? / Quoi ?', 'quoi'), 'exact');
  assert.equal(checkWriting('Le cœur', 'le coeur'), 'accents');
  assert.equal(checkWriting('Merci', 'merde'), 'wrong');
});

test('"A / B" cards split into two writing prompts', () => {
  const items = writeItems([card('La mère / Le père', 'Мать / Отец'), card('Oui', 'Да')]);
  assert.deepEqual(items.map((i) => i.fr), ['La mère', 'Le père', 'Oui']);
});

test('imported cards are trimmed and de-duplicated', () => {
  const out = cleanImported(
    [{ fr: ' Le chat ', ru: 'Кошка' }, { fr: 'Le chat', ru: 'Кошка' }, { fr: '', ru: 'x' }, { fr: 'Oui', ru: 'Да', say: ' ' }],
    [{ fr: 'Oui', ru: 'Да' }],
  );
  assert.deepEqual(out, [{ fr: 'Le chat', ru: 'Кошка', say: undefined, note: undefined }]);
});

test('reminder plan: today uses progress, skips once the goal is met, caps the count', () => {
  const now = new Date('2026-11-30T12:00:00');
  const days: Days = { '2026-11-29': { l: 25, a: 30 }, '2026-11-30': { l: 13, a: 20 } };
  const plan = reminderPlan(now, ['19:00', '10:00'], days, 25, 3);
  assert.equal(plan.length, 5); // 10:00 today is past
  assert.equal(plan[0].at.getHours(), 19);
  assert.equal(plan[0].title, 'Ещё 12 слов до цели');
  assert.match(plan[0].body, /серию: 1 день/);
  assert.equal(plan[1].at.getDate(), 1);
  days['2026-11-30'].l = 25;
  assert.equal(reminderPlan(now, ['19:00'], days, 25, 3).length, 2);
  assert.equal(reminderPlan(now, ['08:00', '12:30', '19:00', '21:00'], {}, 25, 30, 60).length, 60);
});
