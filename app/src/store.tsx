import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { PRESETS } from './data/presets';
import { answer as nextStep, keyOf, step, trackDay, type Card, type CardSet, type Days, type Progress, type StudyCard } from './logic';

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
};

type Store = {
  ready: boolean;
  state: State;
  sets: CardSet[];
  enabledCards: StudyCard[];
  allCards: StudyCard[];
  setDir: (d: State['dir']) => void;
  setEnabled: (ids: string[], on: boolean) => void;
  answer: (c: Card, knew: boolean) => void;
  addSet: (title: string, cards: Card[]) => CardSet;
  deleteSet: (id: string) => void;
  setGoal: (n: number) => void;
  setReminders: (r: Reminders) => void;
  resetProgress: () => void;
  markSeen: (id: string) => void;
  resetTips: () => void;
};

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<State>(initial);
  const [ready, setReady] = useState(false);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (raw) setState({ ...initial, ...(JSON.parse(raw) as Partial<State>) });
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

  const sets = useMemo(() => [...PRESETS, ...state.custom], [state.custom]);
  const allCards = useMemo(() => sets.flatMap((s) => s.cards.map((c) => ({ ...c, set: s.id }))), [sets]);
  const enabledCards = useMemo(() => {
    const off = new Set(state.disabled);
    return allCards.filter((c) => !off.has(c.set));
  }, [allCards, state.disabled]);

  const setDir = useCallback((dir: State['dir']) => setState((s) => ({ ...s, dir })), []);
  const setEnabled = useCallback((ids: string[], on: boolean) => {
    setState((s) => {
      const off = new Set(s.disabled);
      ids.forEach((id) => (on ? off.delete(id) : off.add(id)));
      return { ...s, disabled: [...off] };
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
  const addSet = useCallback((title: string, cards: Card[]) => {
    const set: CardSet = { id: 'c' + Date.now(), title: title.trim() || 'Мой набор', topic: 'Мои наборы', level: '', custom: true, cards };
    setState((s) => ({ ...s, custom: [...s.custom, set] }));
    return set;
  }, []);
  const deleteSet = useCallback((id: string) => {
    setState((s) => ({ ...s, custom: s.custom.filter((x) => x.id !== id), disabled: s.disabled.filter((x) => x !== id) }));
  }, []);
  const setGoal = useCallback((goal: number) => setState((s) => ({ ...s, goal })), []);
  const setReminders = useCallback((reminders: Reminders) => setState((s) => ({ ...s, reminders })), []);
  const resetProgress = useCallback(() => setState((s) => ({ ...s, progress: {} })), []);
  const markSeen = useCallback((id: string) => setState((s) => (s.seen.includes(id) ? s : { ...s, seen: [...s.seen, id] })), []);
  const resetTips = useCallback(() => setState((s) => ({ ...s, seen: [] })), []);

  const value = useMemo<Store>(
    () => ({ ready, state, sets, enabledCards, allCards, setDir, setEnabled, answer, addSet, deleteSet, setGoal, setReminders, resetProgress, markSeen, resetTips }),
    [ready, state, sets, enabledCards, allCards, setDir, setEnabled, answer, addSet, deleteSet, setGoal, setReminders, resetProgress, markSeen, resetTips],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore outside StoreProvider');
  return s;
}
