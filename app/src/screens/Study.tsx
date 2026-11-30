import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Animated, PanResponder, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { buildSession, dayKey, learnedOn, LEARNED_AT, plural, shuffle, step, streak, type StudyCard } from '../logic';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { Bar, Button, Header, IconTile, Segmented } from '../ui';

const SESSION = 20;
const SWIPE = 90;

export type Review = { cards: StudyCard[]; label: string };

export function StudyScreen({ review, onReviewTaken, go, active = true }: { review: Review | null; onReviewTaken: () => void; go: (tab: 'sets' | 'progress') => void; active?: boolean }) {
  const { ready, state, sets, enabledCards, answer, setDir } = useStore();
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

  // Latest values for callbacks created once (pan responder).
  const latest = useRef({ enabledCards, progress: state.progress, focusSets });
  latest.current = { enabledCards, progress: state.progress, focusSets };

  const resetCard = useCallback(() => {
    setFlipped(false);
    flip.setValue(0);
    dragX.setValue(0);
  }, [flip, dragX]);

  const start = useCallback((list?: StudyCard[], lbl = '') => {
    const q = list ? shuffle(list) : buildSession(latest.current.enabledCards, latest.current.progress, SESSION, Date.now(), Math.random, latest.current.focusSets);
    setQueue(q);
    setPos(0);
    setDone(0);
    setSize(q.length);
    setLabel(lbl);
    resetCard();
  }, [resetCard]);

  // New session when the app is loaded or the chosen sets change.
  const setsKey = state.disabled.join(',') + '|' + state.custom.map((s) => s.id).join(',');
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
      // Show the word again a few cards later.
      const q = queue.slice();
      q.splice(pos, 1);
      q.splice(Math.min(pos + 3, q.length), 0, cur);
      setQueue(q);
    }
    resetCard();
  }, [queue, pos, answer, resetCard]);

  const onAnswerRef = useRef(onAnswer);
  onAnswerRef.current = onAnswer;

  const toggleFlip = () => {
    const to = flipped ? 0 : 1;
    setFlipped(!flipped);
    Animated.timing(flip, { toValue: to, duration: 320, useNativeDriver: true }).start();
  };
  const toggleFlipRef = useRef(toggleFlip);
  toggleFlipRef.current = toggleFlip;

  // On a computer: → knew it, ← didn't, space or Enter flips the card.
  useEffect(() => {
    if (Platform.OS !== 'web' || !active) return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const knew = e.key === 'ArrowRight';
        Animated.timing(dragX, { toValue: (knew ? 1 : -1) * (width + 100), duration: 160, useNativeDriver: true }).start(() => onAnswerRef.current(knew));
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        toggleFlipRef.current();
      }
    };
    globalThis.addEventListener?.('keydown', onKey);
    return () => globalThis.removeEventListener?.('keydown', onKey);
  }, [active, dragX, width]);

  const pastSwipe = useRef(false);
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 10 && Math.abs(g.dx) > Math.abs(g.dy),
      onPanResponderMove: (_, g) => {
        dragX.setValue(g.dx);
        const past = Math.abs(g.dx) > SWIPE;
        if (past !== pastSwipe.current) {
          pastSwipe.current = past;
          if (past) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        }
      },
      onPanResponderRelease: (_, g) => {
        pastSwipe.current = false;
        if (Math.abs(g.dx) > SWIPE) {
          const knew = g.dx > 0;
          Animated.timing(dragX, { toValue: (knew ? 1 : -1) * (width + 100), duration: 180, useNativeDriver: true }).start(() => onAnswerRef.current(knew));
        } else {
          Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start();
        }
      },
      onPanResponderTerminate: () => Animated.spring(dragX, { toValue: 0, useNativeDriver: true }).start(),
    }),
  ).current;

  const now = new Date();
  const today = learnedOn(state.days, dayKey(now));
  const s = streak(state.days, state.goal, now);
  const learnedTotal = enabledCards.filter((x) => step(state.progress, x) >= LEARNED_AT).length;

  const front = state.dir === 'fr' ? 'fr' : 'ru';
  const back = state.dir === 'fr' ? 'ru' : 'fr';

  const side = (which: 'fr' | 'ru', hint: boolean) =>
    which === 'fr' ? (
      <>
        <Text style={[styles.tag, { color: c.accent, backgroundColor: c.soft }]}>FRANÇAIS</Text>
        <Pressable accessibilityLabel="Произнести" onPress={() => card && sayFrench(card.fr)} style={[styles.speak, { backgroundColor: c.soft }]} hitSlop={8}>
          <Ionicons name="volume-high" size={22} color={c.accent} />
        </Pressable>
        <Text style={[styles.word, { color: c.ink }]}>{card?.fr}</Text>
        {card?.say ? <Text style={[styles.say, { color: c.accent }]}>{card.say}</Text> : null}
        {card?.note ? <Text style={[styles.note, { color: c.muted }]}>{card.note}</Text> : null}
        {hint ? <Text style={[styles.hint, { color: c.muted }]}>Нажмите, чтобы увидеть перевод</Text> : null}
      </>
    ) : (
      <>
        <Text style={[styles.tag, { color: c.muted, backgroundColor: c.chip }]}>ПЕРЕВОД</Text>
        <Text style={[styles.word, { color: c.ink }]}>{card?.ru}</Text>
        {hint ? <Text style={[styles.hint, { color: c.muted }]}>Нажмите, чтобы увидеть по-французски</Text> : null}
      </>
    );

  const rotateFront = flip.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });
  const rotateBack = flip.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const tilt = dragX.interpolate({ inputRange: [-300, 0, 300], outputRange: ['-12deg', '0deg', '12deg'] });
  const yesOpacity = dragX.interpolate({ inputRange: [0, SWIPE], outputRange: [0, 1], extrapolate: 'clamp' });
  const noOpacity = dragX.interpolate({ inputRange: [-SWIPE, 0], outputRange: [1, 0], extrapolate: 'clamp' });

  let body;
  if (!ready) {
    body = <Text style={[styles.center, { color: c.muted }]}>Загрузка…</Text>;
  } else if (!size) {
    body = (
      <View style={styles.done}>
        <IconTile icon="albums-outline" size={72} />
        <Text style={[styles.doneTitle, { color: c.ink }]}>Нет карточек</Text>
        <Text style={[styles.doneText, { color: c.muted }]}>Включите хотя бы один набор во вкладке «Наборы».</Text>
        <Button title="Открыть наборы" onPress={() => go('sets')} style={styles.doneBtn} />
      </View>
    );
  } else if (!card) {
    body = (
      <View style={styles.done}>
        <IconTile icon="checkmark-done" size={72} tone="solid" />
        <Text style={[styles.doneTitle, { color: c.ink }]}>Сессия готова</Text>
        <Text style={[styles.doneText, { color: c.muted }]}>
          Вы прошли {plural(size, 'карточку', 'карточки', 'карточек')}. Слова, которые вы не знали, появятся снова в следующей сессии.
        </Text>
        <Button title="Ещё 20 карточек" onPress={() => start()} style={styles.doneBtn} />
      </View>
    );
  } else {
    body = (
      <>
        <View style={styles.stage} {...pan.panHandlers}>
          <Animated.View style={[StyleSheet.absoluteFill, { transform: [{ translateX: dragX }, { rotate: tilt }] }]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Перевернуть карточку"
              accessibilityHint="Свайп вправо — знаю, влево — не знаю"
              accessibilityActions={[{ name: 'know', label: 'Знаю' }, { name: 'dontknow', label: 'Не знаю' }]}
              onAccessibilityAction={(e) => onAnswer(e.nativeEvent.actionName === 'know')}
              onPress={toggleFlip}
              style={StyleSheet.absoluteFill}
            >
              <Animated.View style={[styles.face, shadow, { backgroundColor: c.surface, borderColor: c.line, transform: [{ perspective: 1400 }, { rotateY: rotateFront }] }]}>
                {side(front, true)}
              </Animated.View>
              <Animated.View style={[styles.face, shadow, { backgroundColor: c.surface, borderColor: c.line, transform: [{ perspective: 1400 }, { rotateY: rotateBack }] }]}>
                {side(back, false)}
              </Animated.View>
            </Pressable>
            <Animated.Text style={[styles.stamp, styles.stampYes, { color: c.accent, borderColor: c.accent, backgroundColor: c.surface, opacity: yesOpacity }]}>Знаю</Animated.Text>
            <Animated.Text style={[styles.stamp, styles.stampNo, { color: c.noFg, borderColor: c.noFg, backgroundColor: c.surface, opacity: noOpacity }]}>Не знаю</Animated.Text>
          </Animated.View>
        </View>
        <View style={styles.swipeHint} accessible={false} importantForAccessibility="no-hide-descendants">
          <View style={styles.swipeSide}>
            <View style={[styles.swipeIcon, { backgroundColor: c.surface, borderColor: c.line }]}><Ionicons name="close" size={22} color={c.noFg} /></View>
            <Text style={[styles.swipeText, { color: c.noFg }]}>Не знаю</Text>
          </View>
          <View style={styles.swipeMidWrap}>
            <Ionicons name="swap-horizontal" size={16} color={c.muted} />
            <Text style={[styles.swipeMid, { color: c.muted }]}>свайп</Text>
          </View>
          <View style={[styles.swipeSide, { justifyContent: 'flex-end' }]}>
            <Text style={[styles.swipeText, { color: c.accent }]}>Знаю</Text>
            <View style={[styles.swipeIcon, { backgroundColor: c.accent, borderColor: c.accent }]}><Ionicons name="checkmark" size={22} color={c.onAccent} /></View>
          </View>
        </View>
      </>
    );
  }

  return (
    <View style={styles.wrap}>
      <Header
        title="Учить"
        subtitle={`Выучено ${learnedTotal} из ${enabledCards.length}`}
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
        <IconTile icon={today >= state.goal ? 'checkmark' : 'flame'} size={38} tone={today >= state.goal ? 'solid' : 'accent'} />
        <View style={{ flex: 1, gap: 6 }}>
          <View style={styles.todayRow}>
            <Text style={{ color: c.ink, fontSize: 15, fontWeight: '700' }}>
              Сегодня {today} из {state.goal}{today >= state.goal ? ' · цель выполнена' : ''}
            </Text>
            <Text style={{ color: c.muted, fontSize: 13 }}>Серия {plural(s, 'день', 'дня', 'дней')}</Text>
          </View>
          <Bar value={today / state.goal} />
        </View>
        <Ionicons name="chevron-forward" size={18} color={c.muted} />
      </Pressable>
      <View style={styles.meta}>
        <Text style={[styles.metaText, { color: c.muted }]}>{size && card ? `Карточка ${Math.min(done + 1, size)} из ${size}` : ''}</Text>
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
  tag: { position: 'absolute', top: 18, left: 18, fontSize: 11, fontWeight: '700', letterSpacing: 1, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' },
  speak: { position: 'absolute', top: 12, right: 12, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  word: { fontSize: 36, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5 },
  say: { fontSize: 20, fontWeight: '600', textAlign: 'center' },
  note: { fontSize: 14, textAlign: 'center', maxWidth: 300, lineHeight: 20 },
  hint: { position: 'absolute', bottom: 18, left: 12, right: 12, fontSize: 13, textAlign: 'center' },
  stamp: { position: 'absolute', top: 22, paddingVertical: 6, paddingHorizontal: 14, borderRadius: 12, borderWidth: 2.5, fontSize: 18, fontWeight: '800', overflow: 'hidden' },
  stampYes: { left: 22, transform: [{ rotate: '-8deg' }] },
  stampNo: { right: 22, transform: [{ rotate: '8deg' }] },
  swipeHint: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 4, paddingTop: 2 },
  swipeSide: { flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 },
  swipeIcon: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  swipeText: { fontSize: 15, fontWeight: '700' },
  swipeMidWrap: { alignItems: 'center', gap: 2 },
  swipeMid: { fontSize: 12 },
  center: { textAlign: 'center', marginTop: 40 },
  done: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 14, paddingHorizontal: 8 },
  doneTitle: { fontSize: 26, fontWeight: '800', textAlign: 'center', letterSpacing: -0.4 },
  doneText: { fontSize: 15, textAlign: 'center', maxWidth: 320, lineHeight: 21 },
  doneBtn: { alignSelf: 'stretch', marginTop: 6 },
});
