import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { AppState, Platform } from 'react-native';
import { PRESETS } from './data/presets';
import { fetchVoices } from './voices';
import {
  answer as nextStep, keyOf, mergeSync, moveProgress, step, trackDay,
  type Card, type CardSet, type Days, type ExamScore, type Plan, type Profile, type Progress, type StudyCard, type SyncData,
} from './logic';
import { authError, supabase } from './supabase';

const KEY = 'bonjour-state-v1';

export type Reminders = { on: boolean; times: string[] }; // "HH:MM"
export type State = {
  dir: 'fr' | 'ru';
  disabled: string[]; // ids of sets that are switched off
  progress: Progress;
  days: Days;
  custom: CardSet[]; // sets made from photos and documents
  goal: number;
  reminders: Reminders;
  seen: string[]; // screens whose first-time tips were shown
  onboarded: boolean; // the first-launch questions were answered
  profile: Profile | null; // answers to those questions
  focus: string[]; // topics from the plan; their new words come first
  hard: string[]; // keys of words moved to "Трудные слова": left out of learning unless hardOn
  hardOn: boolean;
  exams: Record<string, ExamScore>; // last exam result per own set
  deleted: string[]; // own sets deleted here, so sync doesn't bring them back
  resetAt: number; // when progress was last reset
  settingsAt: number; // when settings last changed; the newer copy wins on sync
};

const initial: State = {
  dir: 'fr',
  disabled: [],
  progress: {},
  days: {},
  custom: [],
  goal: 25,
  reminders: { on: false, times: ['10:00', '19:00'] },
  seen: [],
  onboarded: false,
  profile: null,
  focus: [],
  hard: [],
  hardOn: false,
  exams: {},
  deleted: [],
  resetAt: 0,
  settingsAt: 0,
};

export type Account = { id: string; email: string } | null;
export type SyncStatus = { kind: 'off' | 'syncing' | 'ok' | 'error'; at?: number; error?: string };
type AuthResult = { ok: true } | { ok: false; error: string } | { ok: false; confirm: true };

type Store = {
  ready: boolean;
  state: State;
  sets: CardSet[];
  enabledCards: StudyCard[];
  allCards: StudyCard[];
  account: Account;
  sync: SyncStatus;
  setDir: (d: State['dir']) => void;
  setEnabled: (ids: string[], on: boolean) => void;
  answer: (c: Card, knew: boolean) => void;
  addSet: (title: string, cards: Card[]) => CardSet;
  deleteSet: (id: string) => void;
  /** Rename an own set and/or replace its words; moved = [old word, new word] keeps that word's progress. */
  updateSet: (id: string, change: { title?: string; cards?: Card[] }, moved?: [Card, Card]) => void;
  /** Move a word to "Трудные слова" (out of learning for now), or back. */
  setHard: (c: Card, hard: boolean) => void;
  setHardOn: (on: boolean) => void;
  /** Save an exam of an own set; the missed words go back to learning (and the set is switched on). */
  saveExam: (setId: string, right: number, total: number, missed: Card[]) => void;
  setGoal: (n: number) => void;
  setReminders: (r: Reminders) => void;
  resetProgress: () => void;
  markSeen: (id: string) => void;
  resetTips: () => void;
  applyPlan: (profile: Profile, plan: Plan, reminders: Reminders) => void;
  setOnboarded: (v: boolean) => void;
  signUp: (email: string, password: string) => Promise<AuthResult>;
  signIn: (email: string, password: string) => Promise<AuthResult>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<string | null>;
  syncNow: () => void;
};

const Ctx = createContext<Store | null>(null);
export const HARD_SET = 'hard';

function toSync(s: State): SyncData {
  return {
    progress: s.progress, days: s.days, custom: s.custom, deleted: s.deleted, resetAt: s.resetAt,
    settings: { dir: s.dir, disabled: s.disabled, goal: s.goal, reminders: s.reminders, profile: s.profile, focus: s.focus, hard: s.hard, hardOn: s.hardOn, exams: s.exams },
    settingsAt: s.settingsAt,
  };
}
function fromSync(s: State, d: SyncData): State {
  return {
    ...s, ...d.settings, progress: d.progress, days: d.days, custom: d.custom, deleted: d.deleted, resetAt: d.resetAt, settingsAt: d.settingsAt,
    // Someone who already answered the questions on another device doesn't get them again.
    onboarded: s.onboarded || !!d.settings.profile,
  };
}
const settings = (s: State, patch: Partial<State>): State => ({ ...s, ...patch, settingsAt: Date.now() });

/** The old web app at the same address kept its progress in localStorage; carry it over on first open. */
function oldWebProgress(): Partial<State> | null {
  if (Platform.OS !== 'web') return null;
  try {
    const raw = globalThis.localStorage?.getItem('bonjour-cards-v1');
    if (!raw) return null;
    const o = JSON.parse(raw) as { dir?: 'fr' | 'ru'; progress?: Progress; days?: Days; resetAt?: number };
    if (!o.progress || !Object.keys(o.progress).length) return null;
    return { dir: o.dir === 'ru' ? 'ru' : 'fr', progress: o.progress, days: o.days ?? {}, resetAt: o.resetAt ?? 0 };
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const [account, setAccount] = useState<Account>(null);
  const [sync, setSync] = useState<SyncStatus>({ kind: 'off' });
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...initial, ...(JSON.parse(raw) as Partial<State>) });
        else {
          const old = oldWebProgress();
          if (old) setState({ ...initial, ...old });
        }
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!ready) return;
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => {
      AsyncStorage.setItem(KEY, JSON.stringify(state)).catch(() => {});
    }, 300);
  }, [state, ready]);

  // ---- Account and sync ----

  useEffect(() => {
    if (!supabase) return;
    const toAccount = (u: { id: string; email?: string } | null | undefined): Account => (u ? { id: u.id, email: u.email ?? '' } : null);
    supabase.auth.getSession().then(({ data }) => setAccount(toAccount(data.session?.user)));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setAccount(toAccount(session?.user)));
    return () => data.subscription.unsubscribe();
  }, []);

  const busy = useRef(false);
  const again = useRef(false);
  const lastSynced = useRef('');

  /** Pull the cloud copy, merge it with this device, save the result to both. */
  const runSync = useCallback(async () => {
    if (!supabase || !account) return;
    if (busy.current) { again.current = true; return; }
    busy.current = true;
    setSync((s) => ({ ...s, kind: 'syncing' }));
    try {
      const { data, error } = await supabase.from('progress').select('data').eq('user_id', account.id).maybeSingle();
      if (error) throw error;
      const cloud = data?.data as SyncData | undefined;
      const local = toSync(stateRef.current);
      const merged = cloud && cloud.settings ? mergeSync(local, cloud) : local;
      const json = JSON.stringify(merged);
      if (!cloud || JSON.stringify(cloud) !== json) {
        const up = await supabase.from('progress').upsert({ user_id: account.id, data: merged, updated_at: new Date().toISOString() });
        if (up.error) throw up.error;
      }
      lastSynced.current = json;
      // Answers given while this ran are kept: merge again with whatever is on the device now.
      setState((s) => {
        const next = fromSync(s, mergeSync(toSync(s), merged));
        if (JSON.stringify(toSync(next)) === JSON.stringify(toSync(s)) && next.onboarded === s.onboarded) return s;
        return next;
      });
      setSync({ kind: 'ok', at: Date.now() });
    } catch (e) {
      setSync({ kind: 'error', at: Date.now(), error: authError(e as { message?: string }) });
    } finally {
      busy.current = false;
      if (again.current) { again.current = false; setTimeout(() => runSync(), 500); }
    }
  }, [account]);

  // Sync on sign-in, a few seconds after each change, and when the app comes back to the front.
  const syncKey = useMemo(() => (ready && account ? JSON.stringify(toSync(state)) : ''), [ready, account, state]);
  useEffect(() => {
    if (!account) { setSync({ kind: 'off' }); lastSynced.current = ''; }
  }, [account]);
  useEffect(() => {
    if (!syncKey || syncKey === lastSynced.current) return;
    const t = setTimeout(() => runSync(), lastSynced.current ? 2500 : 0);
    return () => clearTimeout(t);
  }, [syncKey, runSync]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => { if (s === 'active' && ready) runSync(); });
    return () => sub.remove();
  }, [ready, runSync]);

  const signUp = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, error: 'Аккаунты ещё не настроены.' };
    const { data, error } = await supabase.auth.signUp({ email: email.trim(), password });
    if (error) return { ok: false, error: authError(error) };
    // With "Confirm email" on, there is no session until the link in the email is opened.
    if (!data.session) return { ok: false, confirm: true };
    return { ok: true };
  }, []);
  const signIn = useCallback(async (email: string, password: string): Promise<AuthResult> => {
    if (!supabase) return { ok: false, error: 'Аккаунты ещё не настроены.' };
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    return error ? { ok: false, error: authError(error) } : { ok: true };
  }, []);
  // Signing out keeps the progress on this device; it just stops syncing.
  // Only this device: the default ('global') would also log out every other phone and browser of this account.
  const signOut = useCallback(async () => { await supabase?.auth.signOut({ scope: 'local' }); }, []);
  const deleteAccount = useCallback(async () => {
    if (!supabase) return null;
    const { error } = await supabase.rpc('delete_my_account');
    if (error) return authError(error);
    await supabase.auth.signOut({ scope: 'local' });
    return null;
  }, []);
  const syncNow = useCallback(() => { runSync(); }, [runSync]);

  // ---- Cards and settings ----

  // "Трудные слова": a set of its own, made of the words moved there; they leave their own sets meanwhile.
  const sets = useMemo(() => {
    const own = [...PRESETS, ...state.custom];
    if (!state.hard.length) return own;
    const hardKeys = new Set(state.hard);
    const byKey = new Map(own.flatMap((x) => x.cards).map((c) => [keyOf(c), c] as const));
    const hardCards = state.hard.map((k) => byKey.get(k)).filter((c): c is Card => !!c);
    const rest = own.map((x) => (x.cards.some((c) => hardKeys.has(keyOf(c))) ? { ...x, cards: x.cards.filter((c) => !hardKeys.has(keyOf(c))) } : x));
    return [...rest, { id: HARD_SET, title: 'Трудные слова', topic: 'Мои наборы', level: '', custom: false, cards: hardCards }];
  }, [state.custom, state.hard]);
  // Imported words get recorded audio from the import service (presets ship with theirs).
  useEffect(() => { fetchVoices(state.custom.flatMap((x) => x.cards.map((c) => c.fr))); }, [state.custom]);
  const allCards = useMemo(() => sets.flatMap((s) => s.cards.map((c) => ({ ...c, set: s.id }))), [sets]);
  const enabledCards = useMemo(() => {
    const off = new Set(state.disabled);
    return allCards.filter((c) => (c.set === HARD_SET ? state.hardOn : !off.has(c.set)));
  }, [allCards, state.disabled, state.hardOn]);

  const setDir = useCallback((dir: State['dir']) => setState((s) => settings(s, { dir })), []);
  const setEnabled = useCallback((ids: string[], on: boolean) => {
    setState((s) => {
      const off = new Set(s.disabled);
      ids.forEach((id) => (on ? off.delete(id) : off.add(id)));
      return settings(s, { disabled: [...off] });
    });
  }, []);
  const answer = useCallback((c: Card, knew: boolean) => {
    setState((s) => {
      const now = Date.now();
      const before = step(s.progress, c);
      const p = nextStep(s.progress, c, knew, now);
      return { ...s, progress: { ...s.progress, [keyOf(c)]: p }, days: trackDay(s.days, before, p.b, new Date(now)) };
    });
  }, []);
  const saveExam = useCallback((setId: string, right: number, total: number, missed: Card[]) => {
    setState((s) => {
      const now = Date.now();
      let { progress, days } = s;
      if (missed.length) {
        progress = { ...progress };
        for (const c of missed) {
          days = trackDay(days, step(progress, c), 0, new Date(now));
          progress[keyOf(c)] = { b: 0, t: now };
        }
      }
      const disabled = missed.length ? s.disabled.filter((x) => x !== setId) : s.disabled;
      return settings({ ...s, progress, days }, { exams: { ...s.exams, [setId]: { right, total, at: now } }, disabled });
    });
  }, []);
  const addSet = useCallback((title: string, cards: Card[]) => {
    const set: CardSet = { id: 'c' + Date.now(), title: title.trim() || 'Мой набор', topic: 'Мои наборы', level: '', custom: true, cards };
    setState((s) => ({ ...s, custom: [...s.custom, set] }));
    return set;
  }, []);
  const deleteSet = useCallback((id: string) => {
    setState((s) => ({ ...s, custom: s.custom.filter((x) => x.id !== id), disabled: s.disabled.filter((x) => x !== id), deleted: [...s.deleted, id] }));
  }, []);
  const setGoal = useCallback((goal: number) => setState((s) => settings(s, { goal })), []);
  const setReminders = useCallback((reminders: Reminders) => setState((s) => settings(s, { reminders })), []);
  const updateSet = useCallback((id: string, change: { title?: string; cards?: Card[] }, moved?: [Card, Card]) => {
    setState((s) => {
      const now = Date.now();
      return {
        ...s,
        custom: s.custom.map((x) => (x.id === id ? { ...x, ...change, title: (change.title ?? x.title).trim() || x.title, editedAt: now } : x)),
        progress: moved ? moveProgress(s.progress, moved[0], moved[1], now) : s.progress,
      };
    });
  }, []);
  const setHard = useCallback((c: Card, hard: boolean) => {
    const k = keyOf(c);
    setState((s) => settings(s, { hard: hard ? [...s.hard.filter((x) => x !== k), k] : s.hard.filter((x) => x !== k) }));
  }, []);
  const setHardOn = useCallback((on: boolean) => setState((s) => settings(s, { hardOn: on })), []);
  const resetProgress = useCallback(() => setState((s) => ({ ...s, progress: {}, resetAt: Date.now() })), []);
  const markSeen = useCallback((id: string) => setState((s) => (s.seen.includes(id) ? s : { ...s, seen: [...s.seen, id] })), []);
  const resetTips = useCallback(() => setState((s) => ({ ...s, seen: [] })), []);
  const applyPlan = useCallback((profile: Profile, plan: Plan, reminders: Reminders) => {
    setState((s) => settings(s, { profile, goal: plan.goal, disabled: plan.disabled, focus: plan.focus, reminders, onboarded: true }));
  }, []);
  const setOnboarded = useCallback((onboarded: boolean) => setState((s) => ({ ...s, onboarded })), []);

  const value = useMemo<Store>(
    () => ({
      ready, state, sets, enabledCards, allCards, account, sync,
      setDir, setEnabled, answer, addSet, deleteSet, updateSet, setHard, setHardOn, saveExam, setGoal, setReminders, resetProgress, markSeen, resetTips,
      applyPlan, setOnboarded, signUp, signIn, signOut, deleteAccount, syncNow,
    }),
    [ready, state, sets, enabledCards, allCards, account, sync,
      setDir, setEnabled, answer, addSet, deleteSet, updateSet, setHard, setHardOn, saveExam, setGoal, setReminders, resetProgress, markSeen, resetTips,
      applyPlan, setOnboarded, signUp, signIn, signOut, deleteAccount, syncNow],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
