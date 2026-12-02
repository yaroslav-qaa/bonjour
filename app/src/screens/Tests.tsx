import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { sayFrench } from '../speech';
import { ALL_TESTS, SECTIONS, buildTest, passed, saveScore, type Item, type Scores, type TestDef } from '../tests';
import { shadow, useColors } from '../theme';
import { BackLink, Bar, Button, Card, Header, IconTile, SectionTitle } from '../ui';

// Results stay on this device under their own key.
const KEY = 'bonjour-tests-v1';
const KIND_LABEL: Record<Item['kind'], string> = { fr: 'Перевод', ru: 'По-французски', grammar: 'Грамматика' };

type Run = { test: TestDef; items: Item[]; i: number; picked: string | null; answers: { item: Item; picked: string }[] };

/** Best results of the lesson tests, kept on this device. */
export async function loadScores(): Promise<Scores> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Scores) : {};
  } catch {
    return {};
  }
}

const newRun = (test: TestDef): Run => ({ test, items: buildTest(test), i: 0, picked: null, answers: [] });

/**
 * The list of tests and a test run. Opened from a lesson of the textbook, it starts straight with that
 * lesson's test (initial) and goes back to the lesson with onExit.
 */
export function TestsScreen({ active, initial, onExit, backLabel = 'Тесты' }: {
  active: boolean; initial?: TestDef; onExit?: () => void; backLabel?: string;
}) {
  const c = useColors();
  const [scores, setScores] = useState<Scores>({});
  const [run, setRun] = useState<Run | null>(() => (initial ? newRun(initial) : null));

  useEffect(() => { loadScores().then(setScores); }, []);
  const save = (next: Scores) => { setScores(next); AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {}); };

  const start = (test: TestDef) => setRun(newRun(test));
  const exit = onExit ?? (() => setRun(null));
  const done = run && run.i >= run.items.length;

  const pick = (opt: string) => {
    if (!run || run.picked || done) return;
    const item = run.items[run.i];
    setRun({ ...run, picked: opt, answers: [...run.answers, { item, picked: opt }] });
    if (item.say) sayFrench(item.say); // the right version, read from the tap so browsers allow the sound
  };
  const next = () => {
    if (!run || !run.picked) return;
    const i = run.i + 1;
    if (i >= run.items.length) {
      const right = run.answers.filter((a) => a.picked === a.item.answer).length;
      save(saveScore(scores, run.test.id, right, run.items.length, Date.now()));
    }
    setRun({ ...run, i, picked: null });
  };

  // Computer keyboard: 1-4 pick an option, Enter goes on.
  useEffect(() => {
    if (Platform.OS !== 'web' || !active || !run || done) return;
    const onKey = (e: KeyboardEvent) => {
      const n = Number(e.key);
      const item = run.items[run.i];
      if (n >= 1 && n <= item.options.length) pick(item.options[n - 1]);
      else if (e.key === 'Enter') next();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (run && done) {
    const right = run.answers.filter((a) => a.picked === a.item.answer).length;
    const total = run.items.length;
    const ok = right / total >= 0.8;
    const wrong = run.answers.filter((a) => a.picked !== a.item.answer);
    const idx = ALL_TESTS.findIndex((t) => t.id === run.test.id);
    const after = ALL_TESTS[idx + 1];
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <BackLink label={backLabel} onPress={exit} />
        <Card style={styles.result}>
          <IconTile icon={ok ? 'trophy' : 'refresh'} size={60} tone={ok ? 'ok' : 'accent'} />
          <Text style={[styles.big, { color: c.ink }]}>{right}<Text style={{ color: c.muted, fontSize: 28 }}> / {total}</Text></Text>
          <Text style={{ color: c.muted, fontSize: 15, fontWeight: '600' }}>{ok ? 'Тест пройден' : 'Нужно 80%'}</Text>
          <View style={{ alignSelf: 'stretch', marginTop: 6 }}><Bar value={right / total} /></View>
        </Card>
        <View style={styles.buttons}>
          <Button title="Ещё раз" kind="ghost" icon="refresh" onPress={() => start(run.test)} style={{ flex: 1 }} />
          {onExit ? <Button title="Готово" icon="checkmark" onPress={onExit} style={{ flex: 1 }} />
            : after ? <Button title="Дальше" icon="arrow-forward" onPress={() => start(after)} style={{ flex: 1 }} /> : null}
        </View>
        {wrong.length ? <SectionTitle>Ошибки</SectionTitle> : null}
        {wrong.map(({ item, picked }, k) => (
          <Card key={k} style={styles.mistake}>
            <Text style={{ color: c.muted, fontSize: 13, fontWeight: '600' }}>{KIND_LABEL[item.kind]}</Text>
            <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600' }}>{item.prompt}</Text>
            <View style={styles.line}>
              <Ionicons name="checkmark-circle" size={18} color={c.ok} />
              <Text style={{ color: c.ok, fontSize: 16, fontWeight: '700', flex: 1 }}>{item.answer}</Text>
              {item.say ? (
                <Pressable onPress={() => sayFrench(item.say!)} hitSlop={8} accessibilityLabel="Произнести">
                  <Ionicons name="volume-high-outline" size={20} color={c.accent} />
                </Pressable>
              ) : null}
            </View>
            <View style={styles.line}>
              <Ionicons name="close-circle" size={18} color={c.danger} />
              <Text style={{ color: c.muted, fontSize: 15, textDecorationLine: 'line-through', flex: 1 }}>{picked}</Text>
            </View>
            {item.hint ? <Text style={{ color: c.ink, fontSize: 14 }}>{item.hint}</Text> : null}
          </Card>
        ))}
      </ScrollView>
    );
  }

  if (run) {
    const item = run.items[run.i];
    const answered = run.picked !== null;
    const right = run.picked === item.answer;
    const french = item.kind === 'fr';
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={styles.top}>
          <BackLink label={backLabel} onPress={exit} />
          <Text style={{ color: c.muted, fontSize: 15, fontWeight: '700' }}>{run.i + 1} / {run.items.length}</Text>
        </View>
        <Bar value={run.i / run.items.length} />
        <View style={[styles.card, shadow, { backgroundColor: c.surface, borderColor: c.line }]}>
          <Text style={{ color: c.muted, fontSize: 13, fontWeight: '700' }}>
            {run.test.review ? `Урок ${item.lesson} · ` : ''}{KIND_LABEL[item.kind]}
          </Text>
          <Text style={[styles.prompt, { color: c.ink, fontSize: item.prompt.length > 40 ? 20 : 26 }]}>{item.prompt}</Text>
          {french ? (
            <Pressable onPress={() => sayFrench(item.prompt)} accessibilityLabel="Произнести" hitSlop={8}
              style={({ pressed }) => [styles.speak, { backgroundColor: c.soft, opacity: pressed ? 0.7 : 1 }]}>
              <Ionicons name="volume-high" size={20} color={c.accent} />
            </Pressable>
          ) : null}
        </View>
        <View style={styles.options}>
          {item.options.map((o, k) => {
            const isRight = answered && o === item.answer;
            const isWrong = answered && o === run.picked && !right;
            return (
              <Pressable
                key={o} onPress={() => pick(o)} disabled={answered} accessibilityRole="button"
                style={({ pressed }) => [
                  styles.option,
                  { backgroundColor: isRight ? c.okBg : isWrong ? c.dangerBg : pressed ? c.chip : c.surface, borderColor: isRight ? c.ok : isWrong ? c.danger : c.line },
                ]}
              >
                <Text style={[styles.num, { color: c.muted }]}>{k + 1}</Text>
                <Text style={[styles.optText, { color: isRight ? c.ok : isWrong ? c.danger : c.ink }]}>{o}</Text>
                {isRight ? <Ionicons name="checkmark-circle" size={22} color={c.ok} /> : null}
                {isWrong ? <Ionicons name="close-circle" size={22} color={c.danger} /> : null}
              </Pressable>
            );
          })}
        </View>
        {answered ? (
          <>
            {item.hint || (item.say && item.kind === 'grammar') ? (
              <View style={[styles.hint, { backgroundColor: right ? c.okBg : c.dangerBg }]}>
                {item.say && item.kind === 'grammar' ? (
                  <View style={styles.line}>
                    <Text style={{ color: c.ink, fontSize: 16, fontWeight: '700', flex: 1 }}>{item.say}</Text>
                    <Pressable onPress={() => sayFrench(item.say!)} hitSlop={8} accessibilityLabel="Произнести">
                      <Ionicons name="volume-high-outline" size={20} color={c.accent} />
                    </Pressable>
                  </View>
                ) : null}
                {item.hint ? <Text style={{ color: c.ink, fontSize: 15 }}>{item.hint}</Text> : null}
              </View>
            ) : null}
            <Button title={run.i + 1 < run.items.length ? 'Дальше' : 'Результат'} onPress={next} />
          </>
        ) : null}
      </ScrollView>
    );
  }

  const doneCount = ALL_TESTS.filter((t) => passed(scores[t.id])).length;
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Header title="Тесты" subtitle={`${doneCount} / ${ALL_TESTS.length}`} />
      <Text style={{ color: c.muted, fontSize: 14 }}>Попова, Казакова. Французский язык</Text>
      {SECTIONS.map((s) => (
        <View key={s.title}>
          <SectionTitle>{s.title}</SectionTitle>
          <Card style={{ paddingVertical: 4 }}>
            {s.tests.map((t, k) => {
              const sc = scores[t.id];
              const ok = passed(sc);
              return (
                <Pressable key={t.id} onPress={() => start(t)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
                  <View style={[styles.row, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                    <View style={[styles.badge, { backgroundColor: ok ? c.ok : t.review ? c.chip : c.soft }]}>
                      {t.review
                        ? <Ionicons name="repeat" size={18} color={ok ? c.onAccent : c.muted} />
                        : <Text style={{ color: ok ? c.onAccent : c.accent, fontWeight: '800', fontSize: 15 }}>{t.lessons[0]}</Text>}
                    </View>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.rowTitle, { color: c.ink }]} numberOfLines={1}>{t.title}</Text>
                      <Text style={{ color: c.muted, fontSize: 13, marginTop: 2 }} numberOfLines={1}>{t.sub}</Text>
                    </View>
                    {sc ? <Text style={{ color: ok ? c.ok : c.muted, fontWeight: '700', fontSize: 14 }}>{sc.best} / {sc.total}</Text> : null}
                    <Ionicons name="chevron-forward" size={18} color={c.muted} />
                  </View>
                </Pressable>
              );
            })}
          </Card>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, gap: 14, paddingBottom: 32 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 6 },
  card: { borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', gap: 12 },
  prompt: { fontWeight: '800', textAlign: 'center', letterSpacing: -0.4 },
  speak: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  options: { gap: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, borderRadius: 16, borderWidth: 1.5, paddingHorizontal: 16, paddingVertical: 12 },
  num: { fontSize: 14, fontWeight: '700', width: 14 },
  optText: { flex: 1, fontSize: 17, fontWeight: '600' },
  hint: { borderRadius: 16, padding: 14, gap: 6 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  result: { alignItems: 'center', gap: 10, paddingVertical: 28, marginTop: 4 },
  big: { fontSize: 52, fontWeight: '800', letterSpacing: -1 },
  buttons: { flexDirection: 'row', gap: 10 },
  mistake: { gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  badge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 16, fontWeight: '600' },
});
