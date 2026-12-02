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

test('plan: level and reason decide the sets, minutes decide the goal', async () => {
  const { buildPlan } = await import('../src/logic.ts');
  const sets = [
    { id: '1', level: 'A1', topic: 'Основы', custom: false, cards: [1, 2, 3] },
    { id: '27', level: 'A2', topic: 'Работа', custom: false, cards: [1, 2] },
    { id: '36', level: 'A2', topic: 'Здоровье', custom: false, cards: [1, 2] },
    { id: 'c1', level: '', topic: 'Мои наборы', custom: true, cards: [1] },
  ];
  const zero = buildPlan({ name: '', level: 'zero', reason: 'work', minutes: 10 }, sets);
  assert.deepEqual(zero.disabled, ['27', '36']);
  assert.equal(zero.goal, 15);
  assert.equal(zero.words, 4);
  const a1 = buildPlan({ name: '', level: 'a1', reason: 'work', minutes: 30 }, sets);
  assert.deepEqual(a1.disabled, ['36']);
  assert.equal(a1.goal, 40);
  assert.equal(buildPlan({ name: '', level: 'a2', reason: 'fun', minutes: 5 }, sets).disabled.length, 0);
});

test('session puts new words from preferred sets first', () => {
  const a = card('a', '1', 'x'), b = card('b', '2', 'y'), c = card('c', '3', 'y');
  const q = buildSession([a, b, c], {}, 3, 0, Math.random, new Set(['y']));
  assert.deepEqual(q.slice(0, 2).map((x) => x.set), ['y', 'y']);
});

test('sync merge: newer answers, larger day counts, deletions and newer settings win', async () => {
  const { mergeSync } = await import('../src/logic.ts');
  const settings = (goal: number) => ({ dir: 'fr' as const, disabled: [], goal, reminders: { on: false, times: [] }, profile: null, focus: [] });
  const set = (id: string) => ({ id, title: id, topic: 'Мои наборы', level: '', custom: true, cards: [] });
  const phone = {
    progress: { 'a|1': { b: 3, t: 10 }, 'b|2': { b: 1, t: 5 } }, days: { '2026-11-30': { l: 5, a: 9 } },
    custom: [set('c1'), set('c2')], deleted: [], resetAt: 0, settings: settings(25), settingsAt: 100,
  };
  const cloud = {
    progress: { 'a|1': { b: 1, t: 4 }, 'b|2': { b: 2, t: 8 }, 'c|3': { b: 0, t: 1 } }, days: { '2026-11-30': { l: 7, a: 3 }, '2026-11-29': { l: 2, a: 2 } },
    custom: [set('c3')], deleted: ['c2'], resetAt: 0, settings: settings(40), settingsAt: 200,
  };
  const m = mergeSync(phone, cloud);
  assert.deepEqual(m.progress, { 'a|1': { b: 3, t: 10 }, 'b|2': { b: 2, t: 8 }, 'c|3': { b: 0, t: 1 } });
  assert.deepEqual(m.days['2026-11-30'], { l: 7, a: 9 });
  assert.deepEqual(m.custom.map((s) => s.id), ['c1', 'c3']);
  assert.equal(m.settings.goal, 40);
  // A reset on one device drops older answers everywhere.
  const reset = mergeSync({ ...phone, resetAt: 9 }, cloud);
  assert.deepEqual(Object.keys(reset.progress), ['a|1']);
});

test('own sets: the later edit wins in sync, and edited words keep their progress', async () => {
  const { mergeSync, moveProgress, cleanCard } = await import('../src/logic.ts');
  const base = { progress: {}, days: {}, deleted: [], resetAt: 0, settings: {} as never, settingsAt: 0 };
  const old = { id: 'c1', title: 'Фото', topic: 'Мои наборы', level: '', custom: true, cards: [{ fr: 'Le chat', ru: 'Кот' }] };
  const renamed = { ...old, title: 'Животные', editedAt: 5 };
  assert.equal(mergeSync({ ...base, custom: [old] }, { ...base, custom: [renamed] }).custom[0].title, 'Животные');
  assert.equal(mergeSync({ ...base, custom: [renamed] }, { ...base, custom: [old] }).custom[0].title, 'Животные');
  const p = moveProgress({ 'Le chat|Кот': { b: 3, t: 10 } }, { fr: 'Le chat', ru: 'Кот' }, { fr: 'Le chat', ru: 'Кошка' }, 100);
  assert.deepEqual(p['Le chat|Кошка'], { b: 3, t: 99 });
  assert.equal(cleanCard({ fr: '  La  pomme ', ru: 'Яблоко', say: ' ', note: '' })?.fr, 'La pomme');
  assert.deepEqual(cleanCard({ fr: 'La pomme', ru: 'Яблоко', say: ' ', note: '' }), { fr: 'La pomme', ru: 'Яблоко' });
  assert.equal(cleanCard({ fr: 'La pomme', ru: ' ' }), null);
});

test('saidRight: speech recognition matches', async () => {
  const { saidRight } = await import('../src/logic.ts');
  assert.equal(saidRight('Le grenier', ['le grenier']), true);
  assert.equal(saidRight('Le grenier', ['grenier']), true); // article not heard
  assert.equal(saidRight('Enchanté(e)', ['enchantée']), true);
  assert.equal(saidRight('La banque / La poste', ['la poste']), true);
  assert.equal(saidRight('Bonjour', ['bon jour', 'bonjour à tous']), true);
  assert.equal(saidRight("L'horaire", ['lorraine']), false);
  assert.equal(saidRight('Je', ['jeu', 'je']), true);
  assert.equal(saidRight('Je', ['jeu']), true); // sounds alike
  assert.equal(saidRight('Le pain', ['le pin']), true); // homophones
  assert.equal(saidRight('Vert', ['verre']), true);
  assert.equal(saidRight('Le château', ['le chateau', 'chapeau']), true);
  assert.equal(saidRight('Les enfants', ['les enfant']), true);
  assert.equal(saidRight('Aller', ['allez']), true);
  assert.equal(saidRight("L'eau", ['lo']), true);
  assert.equal(saidRight('La fenêtre', ['la fenêtres']), true);
  assert.equal(saidRight('Merci', ['bonjour']), false);
  assert.equal(saidRight('La voiture', ['la maison']), false);
  assert.equal(saidRight('Le chien', ['le chat']), false);
  assert.equal(saidRight('Le grenier', []), false);
  assert.equal(saidRight('Aujourd’hui', ["aujourd'hui"]), true);
  assert.equal(saidRight('Le restaurant', ['le restaurent']), true); // one slip in a long word
  assert.equal(saidRight('La cave', ['la cage']), true); // one sound off is forgiven
  assert.equal(saidRight('La cave', ['la plage']), false);
});

test('examGrade', async () => {
  const { examGrade } = await import('../src/logic.ts');
  assert.deepEqual([examGrade(10, 10), examGrade(8, 10), examGrade(5, 10), examGrade(4, 10), examGrade(0, 0)], [5, 4, 3, 2, 2]);
});

test('spellDiff and writingNote show where the writing is wrong', async () => {
  const { spellDiff, writingNote } = await import('../src/logic.ts');
  const d = spellDiff('La cave', 'la kave');
  assert.deepEqual(d.want, [{ t: 'La ', ok: true }, { t: 'c', ok: false }, { t: 'ave', ok: true }]);
  assert.deepEqual(d.got, [{ t: 'la ', ok: true }, { t: 'k', ok: false }, { t: 'ave', ok: true }]);
  assert.equal(spellDiff('La banque / La poste', 'la post').right, 'La poste');
  assert.equal(writingNote('Le café', 'le cafe'), 'Ошибка в акцентах');
  assert.equal(writingNote('La cave', 'le cave'), 'Артикль: «la», а не «le»');
  assert.equal(writingNote('La cave', 'cave'), 'Не хватает артикля «la»');
  assert.equal(writingNote("L'horaire", 'horaire'), "Не хватает артикля «l'»");
  assert.equal(writingNote('La cave', 'la cave'), undefined);
  assert.equal(writingNote('Bonjour', 'bonjur'), undefined);
});
