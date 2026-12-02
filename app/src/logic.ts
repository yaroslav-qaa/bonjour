// Pure learning logic: no React, no storage. Tested with `npm test` (node --test).

export type Card = { fr: string; ru: string; say?: string; note?: string };
export type CardSet = {
  id: string;
  title: string;
  topic: string;
  level: string;
  custom: boolean;
  cards: Card[];
  editedAt?: number; // own sets: time of the last rename or word change, so the newer copy wins in sync
};
export type StudyCard = Card & { set: string };
/** b: step (0..MAX_STEP), t: time of the last answer (ms). */
export type Progress = Record<string, { b: number; t: number }>;
/** Per day "YYYY-MM-DD": l = words learned that day, a = answers given. */
export type Days = Record<string, { l: number; a: number }>;

export const LEARNED_AT = 3; // a word is "learned" after three "Знаю" in a row of steps
export const MAX_STEP = 6;
const DAY = 864e5;
// Days until a learned word comes back for review, by step.
const REVIEW_AFTER: Record<number, number> = { 3: 2, 4: 6, 5: 14, 6: 30 };

export function keyOf(c: Card): string {
  return c.fr + '|' + c.ru;
}

export function step(progress: Progress, c: Card): number {
  const p = progress[keyOf(c)];
  return p ? p.b : -1;
}

export function isDue(progress: Progress, c: Card, now: number): boolean {
  const p = progress[keyOf(c)];
  if (!p || p.b < LEARNED_AT) return false;
  return now - p.t >= (REVIEW_AFTER[p.b] ?? 30) * DAY;
}

/** New progress entry after an answer. "Знаю" moves one step up, "Не знаю" goes back to 0. */
export function answer(progress: Progress, c: Card, knew: boolean, now: number): { b: number; t: number } {
  const old = step(progress, c);
  return { b: knew ? Math.min(MAX_STEP, Math.max(old, 0) + 1) : 0, t: now };
}

export function shuffle<T>(a: T[], rnd: () => number = Math.random): T[] {
  const out = a.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Cards for one session: words due for review (up to a quarter), words in progress (weakest first),
 * then new words; filled up with other learned words when the pool runs short.
 */
export function buildSession(
  pool: StudyCard[],
  progress: Progress,
  size: number,
  now: number,
  rnd: () => number = Math.random,
  preferSets?: Set<string>, // new words from these sets come first (the plan's focus topics)
): StudyCard[] {
  const s = (c: Card) => step(progress, c);
  const due = shuffle(pool.filter((c) => isDue(progress, c, now)), rnd);
  const learning = shuffle(pool.filter((c) => s(c) >= 0 && s(c) < LEARNED_AT), rnd).sort((a, b) => s(a) - s(b));
  let fresh = shuffle(pool.filter((c) => s(c) < 0), rnd);
  if (preferSets?.size) fresh = fresh.filter((c) => preferSets.has(c.set)).concat(fresh.filter((c) => !preferSets.has(c.set)));
  const known = shuffle(pool.filter((c) => s(c) >= LEARNED_AT && !isDue(progress, c, now)), rnd);
  const reviews = due.slice(0, Math.ceil(size / 4));
  let q = reviews.concat(learning, fresh).slice(0, size);
  if (q.length < size) q = q.concat(due.slice(reviews.length), known).slice(0, size);
  return q;
}

// ---- Days, goal, streak ----

function pad(n: number) {
  return (n < 10 ? '0' : '') + n;
}
export function dayKey(d: Date): string {
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
export function learnedOn(days: Days, k: string): number {
  return days[k]?.l ?? 0;
}

/** Count an answer in today's stats; a word that crosses LEARNED_AT counts as learned today. */
export function trackDay(days: Days, before: number, after: number, now: Date): Days {
  const k = dayKey(now);
  const prev = days[k];
  const d = { l: prev?.l ?? 0, a: prev?.a ?? 0 };
  d.a += 1;
  if (before < LEARNED_AT && after >= LEARNED_AT) d.l += 1;
  return { ...days, [k]: d };
}

/** Days in a row with the goal met. Today counts only once it is met; until then the streak is still alive. */
export function streak(days: Days, goal: number, now: Date): number {
  const d = new Date(now);
  let s = 0;
  if (learnedOn(days, dayKey(d)) >= goal) s = 1;
  d.setDate(d.getDate() - 1);
  while (learnedOn(days, dayKey(d)) >= goal) {
    s++;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

export function bestStreak(days: Days, goal: number): number {
  const keys = Object.keys(days).filter((k) => learnedOn(days, k) >= goal).sort();
  let best = 0, run = 0;
  let prev: Date | null = null;
  for (const k of keys) {
    const t = new Date(k + 'T12:00:00');
    run = prev && Math.round((t.getTime() - prev.getTime()) / DAY) === 1 ? run + 1 : 1;
    prev = t;
    best = Math.max(best, run);
  }
  return best;
}

export function plural(n: number, one: string, few: string, many: string): string {
  const m10 = n % 10, m100 = n % 100;
  return n + ' ' + (m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many);
}

// ---- Writing check ----

export function norm(s: string, keepAccents = false): string {
  let out = String(s).toLowerCase()
    .replace(/[’`´]/g, "'")
    .replace(/[.,!?¡¿;:«»"…\-–—]/g, ' ')
    .replace(/'\s+/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  if (!keepAccents) out = out.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/æ/g, 'ae');
  return out;
}

/** "Enchanté(e)" -> ["Enchantée", "Enchanté"]; "Que ? / Quoi ?" -> each part too. */
export function accepted(fr: string): string[] {
  const out: string[] = [];
  for (const p of fr.split(/\s+\/\s+/).concat(fr)) {
    out.push(p.replace(/\(([^)]*)\)/g, '$1'));
    out.push(p.replace(/\([^)]*\)/g, ''));
  }
  return out;
}

export type WriteResult = 'exact' | 'accents' | 'wrong';
export function checkWriting(expected: string, typed: string): WriteResult {
  let close = false;
  for (const a of accepted(expected)) {
    if (norm(a, true) === norm(typed, true)) return 'exact';
    if (norm(a) === norm(typed)) close = true;
  }
  return close ? 'accents' : 'wrong';
}

/** Writing prompts: "A / B" cards with matching translations become two prompts. */
export function writeItems(cards: StudyCard[]): { fr: string; ru: string; card: StudyCard }[] {
  const items: { fr: string; ru: string; card: StudyCard }[] = [];
  for (const c of cards) {
    const f = c.fr.split(/\s+\/\s+/), r = c.ru.split(/\s+\/\s+/);
    if (f.length > 1 && f.length === r.length) f.forEach((p, i) => items.push({ fr: p, ru: r[i], card: c }));
    else items.push({ fr: c.fr, ru: c.ru, card: c });
  }
  return items;
}

// ---- Imported words ----

/** Clean up cards that came back from the import service: trim, drop empties and duplicates. */
export function cleanImported(cards: Card[], existing: Card[] = []): Card[] {
  const seen = new Set(existing.map(keyOf));
  const out: Card[] = [];
  for (const c of cards) {
    const card: Card = { fr: (c.fr ?? '').trim(), ru: (c.ru ?? '').trim(), say: c.say?.trim() || undefined, note: c.note?.trim() || undefined };
    if (!card.fr || !card.ru || seen.has(keyOf(card))) continue;
    seen.add(keyOf(card));
    out.push(card);
  }
  return out;
}

// ---- Daily reminders ----

export type Reminder = { at: Date; title: string; body: string };

/**
 * Local notifications for the next days at the chosen times ("HH:MM").
 * Today's text uses today's progress; once today's goal is met, today's remaining reminders are skipped.
 * The app reschedules on every start and after answers, so the plan stays fresh.
 */
export function reminderPlan(now: Date, times: string[], days: Days, goal: number, horizonDays = 14, max = 60): Reminder[] {
  const parsed = times
    .map((t) => t.split(':').map(Number))
    .filter(([h, m]) => h >= 0 && h < 24 && m >= 0 && m < 60)
    .sort((a, b) => a[0] * 60 + a[1] - (b[0] * 60 + b[1]));
  const learned = learnedOn(days, dayKey(now));
  const s = streak(days, goal, now);
  const out: Reminder[] = [];
  for (let d = 0; d < horizonDays && out.length < max; d++) {
    for (const [h, m] of parsed) {
      const at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, h, m, 0, 0);
      if (at.getTime() <= now.getTime()) continue;
      if (d === 0) {
        if (learned >= goal) continue;
        out.push({
          at,
          title: learned ? 'Ещё ' + plural(goal - learned, 'слово', 'слова', 'слов') + ' до цели' : 'Bonjour! Время французского',
          body: 'Сегодня выучено ' + learned + ' из ' + goal + '.' +
            (s ? ' Не прерывайте серию: ' + plural(s, 'день', 'дня', 'дней') + '.' : ' 10 минут, и цель ближе.'),
        });
      } else {
        out.push({ at, title: 'Bonjour! Время французского', body: 'Цель на сегодня: ' + plural(goal, 'слово', 'слова', 'слов') + '. 10 минут, и серия продолжится.' });
      }
      if (out.length >= max) break;
    }
  }
  return out;
}

// ---- Personal plan from the onboarding answers ----

export type Level = 'zero' | 'a1' | 'a2';
export type Reason = 'travel' | 'move' | 'work' | 'study' | 'fun';
export type Profile = { name: string; level: Level; reason: Reason; minutes: number };

export const GOAL_BY_MINUTES: Record<number, number> = { 5: 10, 10: 15, 20: 25, 30: 40 };

/** Topics that matter most for each reason; their words come first in sessions. */
export const FOCUS_TOPICS: Record<Reason, string[]> = {
  travel: ['Основы', 'Еда', 'Город', 'Покупки', 'Время'],
  move: ['Основы', 'Дом', 'Город', 'Здоровье', 'Покупки', 'Люди'],
  work: ['Основы', 'Работа', 'Люди', 'Глаголы', 'Время'],
  study: ['Грамматика', 'Глаголы', 'Основы', 'Время', 'Описание'],
  fun: ['Основы', 'Досуг', 'Описание', 'Природа', 'Еда'],
};

export type Plan = { goal: number; disabled: string[]; focus: string[]; words: number; days: number };

/**
 * Which sets to switch on and how many words a day:
 * from zero - all A1 sets; with some French - A1 plus A2 sets of the focus topics; A2 - everything.
 */
export function buildPlan(p: Profile, sets: { id: string; level: string; topic: string; custom: boolean; cards: unknown[] }[]): Plan {
  const goal = GOAL_BY_MINUTES[p.minutes] ?? 25;
  const focus = FOCUS_TOPICS[p.reason];
  const on = (s: (typeof sets)[number]) =>
    s.custom || s.level === 'A1' || p.level === 'a2' || (p.level === 'a1' && focus.includes(s.topic));
  const disabled = sets.filter((s) => !on(s)).map((s) => s.id);
  const words = sets.filter(on).reduce((n, s) => n + s.cards.length, 0);
  return { goal, disabled, focus, words, days: Math.ceil(words / goal) };
}

// ---- Sync between devices ----

export type Settings = {
  dir: 'fr' | 'ru';
  disabled: string[];
  goal: number;
  reminders: { on: boolean; times: string[] };
  profile: Profile | null;
  focus: string[];
  hard?: string[]; // keys of words moved to "Трудные слова" (left out of learning)
  hardOn?: boolean; // learn the hard words too
  exams?: Record<string, ExamScore>; // last exam per own set
};
export type ExamScore = { right: number; total: number; at: number };

/** School grade 2-5 for an exam score. */
export function examGrade(right: number, total: number): number {
  const r = total ? right / total : 0;
  return r >= 0.9 ? 5 : r >= 0.75 ? 4 : r >= 0.5 ? 3 : 2;
}
export type SyncData = {
  progress: Progress;
  days: Days;
  custom: CardSet[];
  deleted: string[]; // ids of deleted own sets, so they don't come back from another device
  resetAt: number;
  settings: Settings;
  settingsAt: number;
};

/** Merge two copies: per word the newer answer wins, days keep the larger counts, newer settings win. */
export function mergeSync(a: SyncData, b: SyncData): SyncData {
  const resetAt = Math.max(a.resetAt || 0, b.resetAt || 0);
  const progress: Progress = {};
  for (const src of [a.progress || {}, b.progress || {}]) {
    for (const [k, p] of Object.entries(src)) {
      if (!p || typeof p.b !== 'number' || (p.t || 0) < resetAt) continue;
      if (!progress[k] || p.t > progress[k].t) progress[k] = { b: p.b, t: p.t };
    }
  }
  const days: Days = { ...(a.days || {}) };
  for (const [k, d] of Object.entries(b.days || {})) {
    const x = days[k];
    days[k] = { l: Math.max(x?.l ?? 0, d?.l ?? 0), a: Math.max(x?.a ?? 0, d?.a ?? 0) };
  }
  const deleted = [...new Set([...(a.deleted || []), ...(b.deleted || [])])];
  const custom: CardSet[] = [];
  for (const s of [...(a.custom || []), ...(b.custom || [])]) {
    if (deleted.includes(s.id)) continue;
    const i = custom.findIndex((x) => x.id === s.id);
    if (i < 0) custom.push(s);
    else if ((s.editedAt || 0) > (custom[i].editedAt || 0)) custom[i] = s; // the later edit wins
  }
  const newer = (b.settingsAt || 0) > (a.settingsAt || 0) ? b : a;
  return { progress, days, custom, deleted, resetAt, settings: newer.settings, settingsAt: newer.settingsAt || 0 };
}

// ---- Editing own sets ----

/** Clean a word typed or edited by hand; null when the French or the translation is missing. */
export function cleanCard(c: Card): Card | null {
  const fr = c.fr.trim().replace(/\s+/g, ' '), ru = c.ru.trim().replace(/\s+/g, ' ');
  if (!fr || !ru) return null;
  const say = c.say?.trim(), note = c.note?.trim();
  return { fr, ru, ...(say ? { say } : {}), ...(note ? { note } : {}) };
}

/** When a word is edited its progress key changes; carry the progress over so learning isn't lost. */
export function moveProgress(progress: Progress, from: Card, to: Card, now: number): Progress {
  const a = keyOf(from), b = keyOf(to);
  const p = progress[a];
  if (a === b || !p || progress[b]) return progress;
  return { ...progress, [b]: { b: p.b, t: Math.max(p.t, now - 1) } };
}

// ---- Exam: was the word said right? ----

function editDistance(a: string, b: string): number {
  const d = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0];
    d[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const t = d[j];
      d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = t;
    }
  }
  return d[b.length];
}

/**
 * A rough key for how French text sounds, so words written differently but said alike match:
 * silent endings, eau/au = o, ai/é/er = e, ou = u, c/qu = k, ph = f, nasal vowels, double letters...
 */
export function soundKey(text: string): string {
  const words = norm(text).replace(/'/g, ' ').split(' ').filter(Boolean);
  return words.map((w0) => {
    let w = w0;
    w = w.replace(/^h/, '').replace(/([^cs])h/g, '$1');
    w = w.replace(/ph/g, 'f').replace(/th/g, 't').replace(/qu/g, 'k').replace(/gu(?=[eiy])/g, 'G');
    w = w.replace(/ch/g, 'S').replace(/sh/g, 'S');
    w = w.replace(/g(?=[eiy])/g, 'j').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/x/g, 'ks').replace(/w/g, 'v').replace(/y/g, 'i');
    w = w.replace(/ill(?=e|$)/g, 'i').replace(/eaux?|aux?|eau/g, 'o').replace(/oi/g, 'wa').replace(/ou/g, 'u').replace(/oeu|eu/g, 'e');
    w = w.replace(/(ai|ei)(?![nm])/g, 'e');
    w = w.replace(/(an|am|en|em)(?![aeiou]|n|m)/g, 'A').replace(/(on|om)(?![aeiou]|n|m)/g, 'O').replace(/(ain|ein|in|im|un|um)(?![aeiou]|n|m)/g, 'I');
    w = w.replace(/([aeiouAOI])s(?=[aeiouAOI])/g, '$1z');
    w = w.replace(/(er|ez|et)$/, 'e');
    if (w.length > 2) w = w.replace(/(e|es|ent)$/, '');
    if (w.length > 1) w = w.replace(/[stdxzp]+$/, '');
    w = w.replace(/G/g, 'g').replace(/(.)\1+/g, '$1');
    return w;
  }).join('');
}

const ARTICLE_RE = /^(le|la|les|l'|un|une|des|du|de la|de l') ?/;

/**
 * Compare what speech recognition heard (all its guesses) with the French word. Lenient on purpose:
 * the recognizer often writes another word that sounds the same, drops the article or misses a sound,
 * so words that sound alike count, and a small difference in sound is forgiven.
 */
export function saidRight(expected: string, heard: string[]): boolean {
  const want = [...new Set(accepted(expected).map((x) => norm(x)).filter(Boolean))];
  const variants = (s: string) => [...new Set([s, s.replace(ARTICLE_RE, '')])].filter(Boolean);
  for (const h0 of heard.map((x) => norm(x)).filter(Boolean)) {
    for (const w0 of want) {
      if (h0 === w0 || (' ' + h0 + ' ').includes(' ' + w0 + ' ')) return true;
      for (const h of variants(h0)) {
        for (const w of variants(w0)) {
          const a = soundKey(h), b = soundKey(w);
          if (!a || !b) continue;
          if (a === b || (b.length >= 3 && a.includes(b))) return true;
          // Beginners: about one sound in three may be off, counted on the word without its article.
          const core = soundKey(w0.replace(ARTICLE_RE, '')).length;
          const slack = core <= 2 ? 0 : core <= 4 ? 1 : core <= 7 ? 2 : 3;
          if (editDistance(a, b) <= slack) return true;
        }
      }
    }
  }
  return false;
}

// ---- Exam: where is the writing wrong? ----

export type Seg = { t: string; ok: boolean };

function segs(s: string, flags: boolean[]): Seg[] {
  const out: Seg[] = [];
  [...s].forEach((ch, i) => {
    const last = out[out.length - 1];
    if (last && last.ok === flags[i]) last.t += ch;
    else out.push({ t: ch, ok: flags[i] });
  });
  return out;
}

/**
 * Letter-by-letter comparison of the typed word with the right one (case ignored, accents count):
 * want = the right spelling with the letters the student missed or got wrong marked, got = what was typed
 * with the wrong letters marked. For "A / B" the variant closest to what was typed is used.
 */
export function spellDiff(expected: string, typed: string): { want: Seg[]; got: Seg[]; right: string } {
  const low = (s: string) => s.toLowerCase().replace(/[’`´]/g, "'");
  const t = typed.trim();
  const variants = [...new Set(accepted(expected).map((x) => x.trim()).filter(Boolean))];
  const right = variants.reduce((best, v) => (editDistance(low(v), low(t)) < editDistance(low(best), low(t)) ? v : best), variants[0] ?? expected);
  const a = [...low(right)], b = [...low(t)];
  const L = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const okA = new Array<boolean>(a.length).fill(false), okB = new Array<boolean>(b.length).fill(false);
  for (let i = 0, j = 0; i < a.length && j < b.length;) {
    if (a[i] === b[j]) { okA[i] = okB[j] = true; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++;
  }
  // Spaces alone are not mistakes worth showing.
  [...right].forEach((ch, i) => { if (ch === ' ') okA[i] = true; });
  [...t].forEach((ch, j) => { if (ch === ' ') okB[j] = true; });
  return { want: segs(right, okA), got: segs(t, okB), right };
}

const ARTICLES = ['le', 'la', 'les', "l'", 'un', 'une', 'des', 'du'];
const article = (s: string) => {
  const m = s.toLowerCase().replace(/[’`´]/g, "'").trim().match(/^(les|le|la|l'|une|un|des|du)(?=\s|[a-zà-ÿœ])/);
  return m && (m[1] === "l'" || /\s/.test(s.trim()[m[1].length] ?? '')) ? m[1] : null;
};

/** A short explanation of a writing mistake: accents only, a wrong or missing article. */
export function writingNote(expected: string, typed: string): string | undefined {
  if (!typed.trim()) return undefined;
  const r = checkWriting(expected, typed);
  if (r === 'exact') return undefined;
  if (r === 'accents') return 'Ошибка в акцентах';
  const { right } = spellDiff(expected, typed);
  const want = article(right), got = article(typed);
  if (want && got && want !== got && ARTICLES.includes(got)) return `Артикль: «${want}», а не «${got}»`;
  if (want && !got) return `Не хватает артикля «${want}»`;
  return undefined;
}
