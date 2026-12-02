import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { buildSession, dayKey, learnedOn, plural, shuffle, step, streak, type StudyCard } from '../logic';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { Bar, Button, Header, IconTile, Segmented } from '../ui';
import { CheckSheet } from './CheckSheet';

const SESSION = 20;
const SWIPE = 90;
const UP = 80; // drag up this far and hold to move the word to "Трудные слова"
const HOLD_MS = 450;

export type Review = { cards: StudyCard[]; label: string };

export function StudyScreen({ review, onReviewTaken, go, active = true }: { review: Review | null; onReviewTaken: () => void; go: (screen: 'sets' | 'progress' | 'import') => void; active?: boolean }) {
  const { ready, state, sets, enabledCards, answer, setDir, setHard } = useStore();
  const focusSets = useMemo(() => new Set(sets.filter((x) => state.focus.includes(x.topic)).map((x) => x.id)), [sets, state.focus]);
  const c = useColors();
  const { width } = useWindowDimensions();

  const [queue, setQueue] = useState<StudyCard[]>([]);
  const [pos, setPos] = useState(0);
  const [done, setDone] = useState(0);
  const [size, setSize] = useState(0);
  const [label, setLabel] = useState('');
  const [flipped, setFlipped] = useState(false);
  const flip = useRef(new Animated.Value(0)).current;
  const dragX = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const [armed, setArmed] = useState(false); // held up long enough: release moves the word to hard words
  const [moved, setMoved] = useState<StudyCard | null>(null); // last word moved, for "Отменить"
  const [checking, setChecking] = useState(false); // RU–FR "Знаю": the word is being written in French
  const [notice, setNotice] = useState(''); // short message under the card
  const [missed, setMissed] = useState(false); // "Не знаю": the card is turned to the answer until the next swipe or "Дальше"

  // Latest values for callbacks created once (pan responder).
  const latest = useRef({ enabledCards, progress: state.progress, focusSets });
  latest.current = { enabledCards, progress: state.progress, focusSets };

  const resetCard = useCallback(() => {
    setMissed(false);
    setFlipped(false);
    flip.setValue(0);
    dragX.setValue(0);
    dragY.setValue(0);
  }, [flip, dragX, dragY]);

  const start = useCallback((list?: StudyCard[], lbl = '') => {
    const q = list ? shuffle(list) : buildSession(latest.current.enabledCards, latest.current.progress, SESSION, Date.now(), Math.random, latest.current.focusSets);
    setQueue(q);
    setPos(0);
    setDone(0);
    setSize(q.length);
    setLabel(lbl);
    resetCard();
  }, [resetCard]);

  // New session when the app is loaded or the chosen sets change (or an own set is edited).
  const setsKey = state.disabled.join(',') + '|' + state.custom.map((s) => s.id + ':' + (s.editedAt ?? 0)).join(',') + '|' + state.hardOn;
  useEffect(() => {
    if (ready) start();
  }, [ready, setsKey, start]);

  // A review of learned words started from the Sets tab.
  useEffect(() => {
    if (review) {
      start(review.cards, review.label);
      onReviewTaken();
    }
  }, [review, start, onReviewTaken]);

  const card = queue[pos];

  const onAnswer = useCallback((knew: boolean) => {
    const cur = queue[pos];
    if (!cur) return;
    answer(cur, knew);
    Haptics.selectionAsync().catch(() => {});
    if (knew) {
      setDone((d) => d + 1);
      setPos((p) => p + 1);
    } else {
      // Show the word again at the end of this session.
      const q = queue.slice();
      q.splice(pos, 1);
      q.push(cur);
      setQueue(q);
    }
    resetCard();
  }, [queue, pos, answer, resetCard]);

  const onAnswerRef = useRef(onAnswer);
  onAnswerRef.current = onAnswer;

  // RU–FR, card turned over and then "Знаю": the answer was seen, so it does not count; the word comes back at the end.
  const onPeeked = useCallback(() => {
    const cur = queue[pos];
    if (!cur) return;
    const q = queue.slice();
    q.splice(pos, 1);
    q.push(cur);
    setQueue(q);
    setNotice('Перевод подсмотрен: слово вернётся в конце');
    resetCard();
  }, [queue, pos, resetCard]);

  /** A swipe (or arrow key) to "Знаю" / "Не знаю". In RU–FR "Знаю" needs the French written first. */
  const swipe = (knew: boolean, fast = false) => {
    const fly = (dir: number, then: () => void) =>
      Animated.timing(dragX, { toValue: dir * (width + 100), duration: fast ? 160 : 180, useNativeDriver: true }).start(then);
    if (missed) { fly(knew ? 1 : -1, () => onAnswerRef.current(false)); return; } // the answer was shown: any swipe goes on
    if (!knew && !flipped && card) {
      // "Не знаю": turn the card to the answer and say the French; the word counts as not known on the next swipe.
      Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start();
      Animated.spring(dragY, { toValue: 0, useNativeDriver: true }).start();
      setFlipped(true);
      Animated.timing(flip, { toValue: 1, duration: 320, useNativeDriver: true }).start();
      setMissed(true);
      setNotice('');
      sayFrench(card.fr); // still inside the swipe, so browsers allow the sound
      return;
    }
    if (knew && state.dir === 'ru' && !flipped) {
      Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start();
      Animated.spring(dragY, { toValue: 0, useNativeDriver: true }).start();
      setNotice('');
      setChecking(true);
      return;
    }
    const peeked = knew && state.dir === 'ru' && flipped;
    fly(knew ? 1 : -1, () => (peeked ? onPeeked() : onAnswerRef.current(knew)));
  };
  const swipeRef = useRef(swipe);
  swipeRef.current = swipe;

  // Card dragged up and held: the word leaves learning for now and goes to "Трудные слова".
  const onHard = useCallback(() => {
    const cur = queue[pos];
    if (!cur) return;
    setHard(cur, true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    const q = queue.slice();
    q.splice(pos, 1);
    setQueue(q);
    setSize((n) => Math.max(0, n - 1));
    setMoved(cur);
    resetCard();
  }, [queue, pos, setHard, resetCard]);
  const onHardRef = useRef(onHard);
  onHardRef.current = onHard;
  const undoHard = () => {
    if (!moved) return;
    setHard(moved, false);
    const q = queue.slice();
    q.splice(pos, 0, moved);
    setQueue(q);
    setSize((n) => n + 1);
    setMoved(null);
    resetCard();
  };
  useEffect(() => {
    if (!moved) return;
    const t = setTimeout(() => setMoved(null), 4000);
    return () => clearTimeout(t);
  }, [moved]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(''), 3500);
    return () => clearTimeout(t);
  }, [notice]);

  const toggleFlip = () => {
    const to = flipped ? 0 : 1;
    setFlipped(!flipped);
    Animated.timing(flip, { toValue: to, duration: 320, useNativeDriver: true }).start();
  };
  const toggleFlipRef = useRef(toggleFlip);
  toggleFlipRef.current = toggleFlip;

  // On a computer: → knew it, ← didn't, space or Enter flips the card.
  useEffect(() => {
    if (Platform.OS !== 'web' || !active || checking) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        Animated.timing(dragY, { toValue: -900, duration: 180, useNativeDriver: true }).start(() => onHardRef.current());
      } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        swipeRef.current(e.key === 'ArrowRight', true);
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggleFlipRef.current();
      }
    };
    globalThis.addEventListener?.('keydown', onKey);
    return () => globalThis.removeEventListener?.('keydown', onKey);
  }, [active, checking, dragY]);

  const pastSwipe = useRef(false);
  const hold = useRef<{ timer?: ReturnType<typeof setTimeout>; armed: boolean }>({ armed: false });
  const disarm = () => {
    if (hold.current.timer) clearTimeout(hold.current.timer);
    hold.current = { armed: false };
    setArmed(false);
  };
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => (Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy)) || (g.dy < -10 && Math.abs(g.dy) > Math.abs(g.dx)),
      onPanResponderMove: (_, g) => {
        dragX.setValue(g.dx);
        dragY.setValue(Math.min(0, g.dy));
        // Up and held: arm the move to "Трудные слова".
        const up = g.dy < -UP && Math.abs(g.dx) < SWIPE;
        if (up && !hold.current.timer && !hold.current.armed) {
          hold.current.timer = setTimeout(() => {
            hold.current = { armed: true };
            setArmed(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
          }, HOLD_MS);
        } else if (!up && (hold.current.timer || hold.current.armed)) {
          disarm();
        }
        const past = Math.abs(g.dx) > SWIPE;
        if (past !== pastSwipe.current) {
          pastSwipe.current = past;
          if (past) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
      },
      onPanResponderRelease: (_, g) => {
        pastSwipe.current = false;
        const wasArmed = hold.current.armed;
        disarm();
        if (wasArmed) {
          Animated.timing(dragY, { toValue: -900, duration: 200, useNativeDriver: true }).start(() => onHardRef.current());
        } else if (Math.abs(g.dx) > SWIPE) {
          swipeRef.current(g.dx > 0);
        } else {
          Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start();
          Animated.spring(dragY, { toValue: 0, useNativeDriver: true }).start();
        }
      },
      onPanResponderTerminate: () => {
        disarm();
        Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start();
        Animated.spring(dragY, { toValue: 0, useNativeDriver: true }).start();
      },
    }),
  ).current;

  const now = new Date();
  const today = learnedOn(state.days, dayKey(now));
  const s = streak(state.days, state.goal, now);

  const front = state.dir === 'fr' ? 'fr' : 'ru';
  const back = state.dir === 'fr' ? 'ru' : 'fr';

  const side = (which: 'fr' | 'ru') =>
    which === 'fr' ? (
      <>
        <Text style={[styles.word, { color: c.ink }]}>{card?.fr}</Text>
        {card?.say ? <Text style={[styles.say, { color: c.accent }]}>{card.say}</Text> : null}
        {card?.note ? <Text style={[styles.note, { color: c.muted }]}>{card.note}</Text> : null}
      </>
    ) : (
      <>
        <Text style={[styles.word, { color: c.ink }]}>{card?.ru}</Text>
      </>
    );

  const rotateFront = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const rotateBack = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const tilt = dragX.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-12deg', '0deg', '12deg'] });
  const yesOpacity = dragX.interpolate({ inputRange: [0, SWIPE], outputRange: [0, 1], extrapolate: 'clamp' });
  const noOpacity = dragX.interpolate({ inputRange: [-SWIPE, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  const hardOpacity = dragY.interpolate({ inputRange: [-UP, -20], outputRange: [1, 0], extrapolate: 'clamp' });

  let body;
  if (!ready) {
    body = <Text style={[styles.center, { color: c.muted }]}>Загрузка…</Text>;
  } else if (!size && !state.custom.length) {
    // No words yet: every set comes from the student's own photos and files.
    body = (
      <View style={styles.done}>
        <IconTile icon="images-outline" size={72} />
        <Text style={[styles.doneTitle, { color: c.ink }]}>Загрузите свои слова</Text>
        <Text style={[styles.doneText, { color: c.muted, textAlign: 'center', paddingHorizontal: 24 }]}>Сфотографируйте страницу учебника или загрузите документ. Из ваших слов получатся карточки.</Text>
        <Button title="Загрузить слова" icon="camera" onPress={() => go('import')} style={styles.doneBtn} />
      </View>
    );
  } else if (!size) {
    body = (
      <View style={styles.done}>
        <IconTile icon="albums-outline" size={72} />
        <Text style={[styles.doneTitle, { color: c.ink }]}>Нет карточек</Text>
        <Button title="Наборы" onPress={() => go('sets')} style={styles.doneBtn} />
      </View>
    );
  } else if (!card) {
    body = (
      <View style={styles.done}>
        <IconTile icon="checkmark-done" size={72} tone="solid" />
        <Text style={[styles.doneTitle, { color: c.ink }]}>Готово</Text>
        <Text style={[styles.doneText, { color: c.muted }]}>{plural(size, 'карточка', 'карточки', 'карточек')}</Text>
        <Button title="Ещё 20" onPress={() => start()} style={styles.doneBtn} />
      </View>
    );
  } else {
    body = (
      <>
        <View style={styles.stage} {...pan.panHandlers}>
          {/* Shows under the card while it is dragged up. */}
          <Animated.View pointerEvents="none" style={[styles.hardHint, { opacity: hardOpacity, backgroundColor: armed ? c.accent : c.soft }]}>
            <Ionicons name={armed ? 'bookmark' : 'bookmark-outline'} size={18} color={armed ? c.onAccent : c.accent} />
            <Text style={{ color: armed ? c.onAccent : c.accent, fontWeight: '700', fontSize: 15 }}>
              {armed ? 'Отпустите: в трудные слова' : 'Задержите, чтобы отложить'}
            </Text>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: dragX }, { translateY: dragY }, { rotate: tilt }] }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Перевернуть карточку"
              accessibilityHint="Свайп вправо — знаю, влево — не знаю"
              accessibilityActions={[{ name: 'know', label: 'Знаю' }, { name: 'dontknow', label: 'Не знаю' }, { name: 'hard', label: 'В трудные слова' }]}
              onAccessibilityAction={(e) => (e.nativeEvent.actionName === 'hard' ? onHard() : swipe(e.nativeEvent.actionName === 'know'))}
              onPress={toggleFlip}
              style={StyleSheet.absoluteFill}
            >
              <Animated.View style={[styles.face, shadow, { backgroundColor: c.surface, borderColor: c.line, transform: [{ perspective: 1400 }, { rotateY: rotateFront }] }]}>
                {side(front)}
              </Animated.View>
              <Animated.View style={[styles.face, shadow, { backgroundColor: c.surface, borderColor: c.line, transform: [{ perspective: 1400 }, { rotateY: rotateBack }] }]}>
                {side(back)}
              </Animated.View>
            </Pressable>
            {/* Stamps only show while swiping; they sit under the speaker and never take taps. */}
            <View pointerEvents="none" style={StyleSheet.absoluteFill}>
              <Animated.Text style={[styles.stamp, styles.stampYes, { color: c.ok, borderColor: c.ok, backgroundColor: c.surface, opacity: yesOpacity }]}>Знаю</Animated.Text>
              <Animated.Text style={[styles.stamp, styles.stampNo, { color: c.noFg, borderColor: c.noFg, backgroundColor: c.surface, opacity: noOpacity }]}>Не знаю</Animated.Text>
            </View>
            {(front === 'fr') !== flipped ? (
              <Pressable accessibilityRole="button" accessibilityLabel="Произнести" onPress={() => sayFrench(card.fr)} style={[styles.speak, { backgroundColor: c.soft }]} hitSlop={8}>
                <Ionicons name="volume-high" size={22} color={c.accent} />
              </Pressable>
            ) : null}
          </Animated.View>
        </View>
        {moved ? (
          <View style={[styles.toast, shadow, { backgroundColor: c.ink }]}>
            <Ionicons name="bookmark" size={18} color={c.surface} />
            <Text style={{ color: c.surface, flex: 1, fontSize: 15 }} numberOfLines={1}>«{moved.fr}» в трудных словах</Text>
            <Pressable onPress={undoHard} accessibilityRole="button" hitSlop={8}>
              <Text style={{ color: c.accent, fontWeight: '800', fontSize: 15 }}>Отменить</Text>
            </Pressable>
          </View>
        ) : missed ? (
          <View style={styles.missed}>
            <Text style={{ color: c.muted, fontSize: 14, flex: 1 }} numberOfLines={2}>Слово вернётся в конце</Text>
            <Button title="Дальше" icon="arrow-forward" onPress={() => swipe(false)} style={{ paddingHorizontal: 20 }} />
          </View>
        ) : notice ? (
          <View style={[styles.toast, shadow, { backgroundColor: c.ink }]} accessibilityLiveRegion="polite">
            <Ionicons name="eye-outline" size={18} color={c.surface} />
            <Text style={{ color: c.surface, flex: 1, fontSize: 15 }}>{notice}</Text>
          </View>
        ) : <View style={styles.swipeHint} accessible={false} importantForAccessibility="no-hide-descendants">
          <View style={styles.swipeSide}>
            <View style={[styles.swipeIcon, { backgroundColor: c.surface, borderColor: c.line }]}><Ionicons name="close" size={22} color={c.noFg} /></View>
          </View>
          <Ionicons name="swap-horizontal" size={18} color={c.muted} />
          <View style={[styles.swipeSide, { justifyContent: 'flex-end' }]}>
            <View style={[styles.swipeIcon, { backgroundColor: c.ok, borderColor: c.ok }]}><Ionicons name="checkmark" size={22} color="#FFFFFF" /></View>
          </View>
        </View>}
        {checking && card ? (
          <CheckSheet card={card} step={step(state.progress, card)} onClose={() => setChecking(false)} onDone={(knew) => { setChecking(false); onAnswer(knew); }} />
        ) : null}
      </>
    );
  }

  return (
    <View style={styles.wrap}>
      <Header
        title="Учить"
        right={
          <Segmented
            style={{ width: 150 }}
            options={[{ value: 'fr', label: 'FR–RU' }, { value: 'ru', label: 'RU–FR' }]}
            value={state.dir}
            onChange={setDir}
          />
        }
      />
      <Pressable onPress={() => go('progress')} accessibilityRole="button" style={({ pressed }) => [styles.today, shadow, { backgroundColor: c.surface, borderColor: c.line, opacity: pressed ? 0.7 : 1 }]}>
        <IconTile icon={today >= state.goal ? 'checkmark' : 'flag'} size={38} tone={today >= state.goal ? 'solid' : 'accent'} />
        <View style={{ flex: 1, gap: 6 }}>
          <View style={styles.todayRow}>
            <Text style={{ color: c.ink, fontSize: 15, fontWeight: '700' }}>{today} / {state.goal}</Text>
            <View style={styles.streak}>
              <Ionicons name="flame" size={14} color={c.accent} />
              <Text style={{ color: c.muted, fontSize: 13, fontWeight: '600' }}>{s}</Text>
            </View>
          </View>
          <Bar value={today / state.goal} />
        </View>
        <Ionicons name="chevron-forward" size={18} color={c.muted} />
      </Pressable>
      <View style={styles.meta}>
        <Text style={[styles.metaText, { color: c.muted }]}>{size && card ? `${Math.min(done + 1, size)} / ${size}` : ''}</Text>
        {label ? <Text style={[styles.metaText, { color: c.accent, fontWeight: '600' }]} numberOfLines={1}>{label}</Text> : null}
      </View>
      {body}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 16, paddingBottom: 10, gap: 12, overflow: 'hidden' },
  today: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 12, paddingHorizontal: 14 },
  todayRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: 8 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 2, marginHorizontal: 2 },
  metaText: { fontSize: 13, flexShrink: 1 },
  stage: { flex: 1, minHeight: 300, maxHeight: 560 },
  face: {
    position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderRadius: 26, borderWidth: StyleSheet.hairlineWidth,
    padding: 24, alignItems: 'center', justifyContent: 'center', gap: 10, backfaceVisibility: 'hidden',
  },
  speak: { position: 'absolute', top: 12, right: 12, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  word: { fontSize: 36, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5 },
  say: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  note: { fontSize: 14, textAlign: 'center', maxWidth: 300, lineHeight: 20 },
  hardHint: { position: 'absolute', bottom: 8, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 999 },
  toast: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 14, marginTop: 12 },
  stamp: { position: 'absolute', top: 22, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 12, borderWidth: 2.5, fontSize: 18, fontWeight: '800', overflow: 'hidden' },
  stampYes: { left: 22, transform: [{ rotate: '-8deg' }] },
  stampNo: { right: 22, transform: [{ rotate: '8deg' }] },
  missed: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 2 },
  swipeHint: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, paddingTop: 2 },
  swipeSide: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  swipeIcon: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  streak: { flexDirection: 'row', alignItems: 'center', gap: 3 },
  center: { textAlign: 'center', marginTop: 40 },
  done: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 8 },
  doneTitle: { fontSize: 26, fontWeight: '800', textAlign: 'center', letterSpacing: -0.4 },
  doneText: { fontSize: 15, textAlign: 'center', maxWidth: 320, lineHeight: 21 },
  doneBtn: { alignSelf: 'stretch', marginTop: 6 },
});
