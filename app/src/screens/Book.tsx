import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { CONTENTS, PAGES, checkTyped, mix, scrambled, type Exercise, type Page } from '../book';
import { sayFrench } from '../speech';
import { passed, type Scores, type TestDef } from '../tests';
import { useColors } from '../theme';
import { BackLink, Button, Card, Header, SectionTitle, Segmented } from '../ui';
import { TestsScreen, loadScores } from './Tests';
import { FullText, UnlockCard } from './FullText';
import { hasFullText, useFullText } from '../bookFull';

type Part = 'rules' | 'words' | 'practice' | 'test';
type View_ = { kind: 'list' } | { kind: 'intro' } | { kind: 'page'; n: number; part: Part } | { kind: 'test'; test: TestDef; back: View_ };

/** «Учебник»: contents of the textbook, one page per lesson, and the lesson tests. */
export function BookScreen({ active }: { active: boolean }) {
  const c = useColors();
  const [view, setView] = useState<View_>({ kind: 'list' });
  const [scores, setScores] = useState<Scores>({});
  const refresh = useCallback(() => { loadScores().then(setScores); }, []);
  useEffect(() => { if (active && view.kind !== 'test') refresh(); }, [active, view.kind, refresh]);

  if (view.kind === 'test') {
    const back = view.back;
    return <TestsScreen key={view.test.id} active={active} initial={view.test} backLabel={back.kind === 'page' ? 'Урок ' + back.n : 'Учебник'} onExit={() => setView(back)} />;
  }

  if (view.kind === 'intro') return <IntroPage onBack={() => setView({ kind: 'list' })} />;

  if (view.kind === 'page') {
    const page = PAGES.find((p) => p.lesson.n === view.n)!;
    const idx = PAGES.indexOf(page);
    return (
      <LessonPage
        key={page.lesson.n} page={page} part={view.part} score={scores[page.test.id]}
        setPart={(part) => setView({ ...view, part })}
        onBack={() => setView({ kind: 'list' })}
        onTest={() => setView({ kind: 'test', test: page.test, back: view })}
        onNext={PAGES[idx + 1] ? () => setView({ kind: 'page', n: PAGES[idx + 1].lesson.n, part: 'rules' }) : undefined}
      />
    );
  }

  const done = PAGES.filter((p) => passed(scores[p.test.id])).length;
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Header title="Учебник" subtitle={`${done} / ${PAGES.length}`} />
      <Text style={{ color: c.muted, fontSize: 14 }}>По учебнику Поповой и Казаковой</Text>
      <SectionTitle>Введение</SectionTitle>
      <Card style={{ paddingVertical: 4 }}>
        <Pressable onPress={() => setView({ kind: 'intro' })} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
          <View style={styles.row}>
            <View style={[styles.badge, { backgroundColor: c.soft }]}>
              <Ionicons name="book-outline" size={18} color={c.accent} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <Text style={[styles.rowTitle, { color: c.ink }]} numberOfLines={1}>Фонетический строй языка</Text>
              <Text style={{ color: c.muted, fontSize: 13, marginTop: 2 }} numberOfLines={1}>Предисловие, алфавит, транскрипция, правила чтения</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.muted} />
          </View>
        </Pressable>
      </Card>
      {CONTENTS.map((s) => (
        <View key={s.title}>
          <SectionTitle>{s.title}</SectionTitle>
          <Card style={{ paddingVertical: 4 }}>
            {s.entries.map((e, k) => {
              const t = e.kind === 'lesson' ? e.page.test : e.test;
              const sc = scores[t.id];
              const ok = passed(sc);
              const open = () => (e.kind === 'lesson'
                ? setView({ kind: 'page', n: e.page.lesson.n, part: 'rules' })
                : setView({ kind: 'test', test: e.test, back: { kind: 'list' } }));
              return (
                <Pressable key={t.id} onPress={open} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
                  <View style={[styles.row, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                    <View style={[styles.badge, { backgroundColor: ok ? c.ok : e.kind === 'review' ? c.chip : c.soft }]}>
                      {e.kind === 'review'
                        ? <Ionicons name="repeat" size={18} color={ok ? c.onAccent : c.muted} />
                        : <Text style={{ color: ok ? c.onAccent : c.accent, fontWeight: '800', fontSize: 15 }}>{e.page.lesson.n}</Text>}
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

function Speak({ fr, size = 18 }: { fr: string; size?: number }) {
  const c = useColors();
  return (
    <Pressable onPress={() => sayFrench(fr)} hitSlop={8} accessibilityLabel="Произнести" style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}>
      <Ionicons name="volume-high-outline" size={size} color={c.accent} />
    </Pressable>
  );
}

/** The book's introduction (preface, alphabet, transcription, phonetics), shipped only in the sealed full text. */
function IntroPage({ onBack }: { onBack: () => void }) {
  const c = useColors();
  const full = useFullText(0);
  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <BackLink label="Учебник" onPress={onBack} />
      <View>
        <Text style={{ color: c.accent, fontSize: 14, fontWeight: '700' }}>Введение</Text>
        <Text style={[styles.h1, { color: c.ink }]} accessibilityRole="header">Фонетический строй французского языка</Text>
      </View>
      {full.blocks ? <FullText blocks={full.blocks} /> : full.ready ? <UnlockCard /> : null}
    </ScrollView>
  );
}

function LessonPage({ page, part, setPart, score, onBack, onTest, onNext }: {
  page: Page; part: Part; setPart: (p: Part) => void; score?: Scores[string];
  onBack: () => void; onTest: () => void; onNext?: () => void;
}) {
  const c = useColors();
  const { lesson, book } = page;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const go = (p: Part) => { setPart(p); scroll.current?.scrollTo({ y: 0, animated: false }); };
  const full = useFullText(lesson.n);
  return (
    <ScrollView ref={scroll} contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <BackLink label="Учебник" onPress={onBack} />
      <View>
        <Text style={{ color: c.accent, fontSize: 14, fontWeight: '700' }}>Урок {lesson.n}</Text>
        <Text style={[styles.h1, { color: c.ink }]} accessibilityRole="header">{lesson.title}</Text>
        <Text style={{ color: c.muted, fontSize: 14, marginTop: 2 }}>{lesson.topics}</Text>
      </View>
      <Segmented
        value={part} onChange={go}
        options={[{ value: 'rules', label: 'Урок' }, { value: 'words', label: 'Слова' }, { value: 'practice', label: 'Практика' }, { value: 'test', label: 'Тест' }]}
      />

      {part === 'rules' && full.blocks ? (
        <>
          <FullText blocks={full.blocks} />
          <Button title="Практика" icon="arrow-forward" onPress={() => go('practice')} />
        </>
      ) : null}

      {part === 'rules' && !full.blocks ? (
        <>
          {full.ready && !full.unlocked && hasFullText(lesson.n) ? <UnlockCard /> : null}
          {book.sound ? (
            <Card style={styles.gap}>
              <Text style={[styles.label, { color: c.muted }]}>Фонетика</Text>
              <Text style={[styles.cardTitle, { color: c.ink }]}>{book.sound}</Text>
              {book.reading?.map((r, k) => (
                <View key={k} style={styles.bullet}>
                  <View style={[styles.dot, { backgroundColor: c.accent }]} />
                  <Text style={[styles.body, { color: c.ink }]}>{r}</Text>
                </View>
              ))}
            </Card>
          ) : null}
          {book.drill?.length ? (
            <Card style={styles.gap}>
              <Text style={[styles.label, { color: c.muted }]}>Упражнение в чтении</Text>
              <View style={styles.drill}>
                {book.drill.map((fr) => (
                  <View key={fr} style={[styles.drillItem, { backgroundColor: c.soft }]}>
                    <Text style={{ color: c.ink, fontSize: 15, fontWeight: '600' }}>{fr}</Text>
                    <Speak fr={fr} size={16} />
                  </View>
                ))}
              </View>
            </Card>
          ) : null}
          {book.rules.map((r, k) => (
            <Card key={k} style={styles.gap}>
              <Text style={[styles.label, { color: c.muted }]}>Правило {k + 1}</Text>
              <Text style={[styles.cardTitle, { color: c.ink }]}>{r.title}</Text>
              <Text style={[styles.body, { color: c.ink }]}>{r.body}</Text>
              {r.ex?.map(([fr, ru], j) => (
                <View key={j} style={[styles.example, { backgroundColor: c.soft }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.ink, fontSize: 16, fontWeight: '700' }}>{fr}</Text>
                    <Text style={{ color: c.muted, fontSize: 14, marginTop: 2 }}>{ru}</Text>
                  </View>
                  <Speak fr={fr} />
                </View>
              ))}
            </Card>
          ))}
          <Card style={styles.gap}>
            <Text style={[styles.label, { color: c.muted }]}>Текст</Text>
            <Text style={[styles.cardTitle, { color: c.ink }]}>{book.text.title}</Text>
            {book.text.lines.map(([fr, ru], k) => (
              <View key={k} style={[styles.textLine, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600' }}>{fr}</Text>
                  <Text style={{ color: c.muted, fontSize: 14, marginTop: 2 }}>{ru}</Text>
                </View>
                <Speak fr={fr} />
              </View>
            ))}
          </Card>
          {book.dialogue?.length ? (
            <Card style={styles.gap}>
              <Text style={[styles.label, { color: c.muted }]}>Диалог</Text>
              {book.dialogue.map(([fr, ru], k) => (
                <View key={k} style={[styles.textLine, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600' }}>{fr}</Text>
                    <Text style={{ color: c.muted, fontSize: 14, marginTop: 2 }}>{ru}</Text>
                  </View>
                  <Speak fr={fr} />
                </View>
              ))}
            </Card>
          ) : null}
          <Button title="Практика" icon="arrow-forward" onPress={() => go('practice')} />
        </>
      ) : null}

      {part === 'words' ? (
        <Card style={{ paddingVertical: 4 }}>
          {lesson.words.map(([fr, ru], k) => (
            <View key={fr} style={[styles.wordRow, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
              <View style={{ flex: 1 }}>
                <Text style={{ color: c.ink, fontSize: 16, fontWeight: '700' }}>{fr}</Text>
                <Text style={{ color: c.muted, fontSize: 14, marginTop: 2 }}>{ru}</Text>
              </View>
              <Speak fr={fr} size={20} />
            </View>
          ))}
        </Card>
      ) : null}

      {part === 'practice' ? (
        <>
          {book.exercises.map((x, k) => <ExerciseCard key={k} n={k + 1} x={x} />)}
          <Button title="Тест урока" icon="school" onPress={() => go('test')} />
        </>
      ) : null}

      {part === 'test' ? (
        <>
          <Card style={[styles.gap, { alignItems: 'center', paddingVertical: 24 }]}>
            <Ionicons name={passed(score) ? 'trophy' : 'school-outline'} size={40} color={passed(score) ? c.ok : c.accent} />
            <Text style={[styles.cardTitle, { color: c.ink, textAlign: 'center' }]}>
              {score ? `Лучший результат: ${score.best} / ${score.total}` : 'Тест ещё не пройден'}
            </Text>
            <Text style={{ color: c.muted, fontSize: 14, textAlign: 'center' }}>Слова и грамматика урока. Нужно 80%.</Text>
          </Card>
          <Button title={score ? 'Пройти ещё раз' : 'Начать тест'} icon="play" onPress={onTest} />
          {onNext ? <Button title="Следующий урок" kind="ghost" icon="arrow-forward" onPress={onNext} /> : null}
        </>
      ) : null}
    </ScrollView>
  );
}

/** One exercise; answers are checked right away and the card shows how many are right. */
function ExerciseCard({ n, x }: { n: number; x: Exercise }) {
  const c = useColors();
  const [right, setRight] = useState<Record<number, boolean>>({});
  const total = x.items.length;
  const got = Object.values(right).filter(Boolean).length;
  const answered = Object.keys(right).length;
  const mark = (i: number, ok: boolean) => setRight((r) => (i in r ? r : { ...r, [i]: ok }));
  return (
    <Card style={styles.gap}>
      <View style={styles.exHead}>
        <Text style={[styles.label, { color: c.muted, flex: 1 }]}>Упражнение {n}</Text>
        {answered ? <Text style={{ color: got === total ? c.ok : c.muted, fontWeight: '700', fontSize: 14 }}>{got} / {total}</Text> : null}
      </View>
      <Text style={[styles.cardTitle, { color: c.ink }]}>{x.title}</Text>
      {x.kind === 'choose' ? x.items.map((q, i) => <ChooseItem key={i} q={q.q} a={q.a} w={q.w} hint={q.hint} onDone={(ok) => mark(i, ok)} />) : null}
      {x.kind === 'type' ? x.items.map((q, i) => <TypeItem key={i} q={q.q} a={q.a} hint={q.hint} onDone={(ok) => mark(i, ok)} />) : null}
      {x.kind === 'order' ? x.items.map((q, i) => <OrderItem key={i} fr={q.fr} ru={q.ru} onDone={(ok) => mark(i, ok)} />) : null}
    </Card>
  );
}

function ItemBox({ children }: { children: ReactNode }) {
  const c = useColors();
  return <View style={[styles.item, { borderTopColor: c.line }]}>{children}</View>;
}

function ChooseItem({ q, a, w, hint, onDone }: { q: string; a: string; w: string[]; hint?: string; onDone: (ok: boolean) => void }) {
  const c = useColors();
  const [options] = useState(() => mix([a, ...w], q));
  const [picked, setPicked] = useState<string | null>(null);
  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    onDone(o === a);
  };
  return (
    <ItemBox>
      <Text style={[styles.q, { color: c.ink }]}>{q}</Text>
      <View style={styles.chips}>
        {options.map((o) => {
          const isRight = picked !== null && o === a;
          const isWrong = picked === o && o !== a;
          return (
            <Pressable key={o} onPress={() => pick(o)} disabled={!!picked} accessibilityRole="button"
              style={[styles.chip, { backgroundColor: isRight ? c.okBg : isWrong ? c.dangerBg : c.chip, borderColor: isRight ? c.ok : isWrong ? c.danger : 'transparent' }]}>
              <Text style={{ color: isRight ? c.ok : isWrong ? c.danger : c.ink, fontWeight: '600', fontSize: 15 }}>{o}</Text>
            </Pressable>
          );
        })}
      </View>
      {picked && picked !== a && hint ? <Text style={{ color: c.muted, fontSize: 14 }}>{hint}</Text> : null}
    </ItemBox>
  );
}

function TypeItem({ q, a, hint, onDone }: { q: string; a: string; hint?: string; onDone: (ok: boolean) => void }) {
  const c = useColors();
  const [text, setText] = useState('');
  const [res, setRes] = useState<ReturnType<typeof checkTyped> | null>(null);
  const check = () => {
    if (res || !text.trim()) return;
    const r = checkTyped(a, text);
    setRes(r);
    onDone(r !== 'wrong');
  };
  const ok = res === 'exact' || res === 'accents';
  const shown = a.split('|')[0];
  return (
    <ItemBox>
      <Text style={[styles.q, { color: c.ink }]}>{q}</Text>
      <View style={styles.form}>
        <TextInput
          value={text} onChangeText={setText} editable={!res} onSubmitEditing={check} submitBehavior="submit"
          autoCapitalize="none" autoCorrect={false} spellCheck={false} placeholder="Ответ" placeholderTextColor={c.muted}
          style={[styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: res ? (ok ? c.ok : c.danger) : c.line }]}
        />
        {res ? null : <Button title="Ок" onPress={check} style={styles.okBtn} />}
      </View>
      {res ? (
        <Text style={{ color: ok ? c.ok : c.danger, fontSize: 15, fontWeight: '700' }}>
          {res === 'exact' ? 'Верно' : res === 'accents' ? `Почти: ${shown}` : `Правильно: ${shown}`}
        </Text>
      ) : null}
      {res === 'wrong' && hint ? <Text style={{ color: c.muted, fontSize: 14 }}>{hint}</Text> : null}
    </ItemBox>
  );
}

function OrderItem({ fr, ru, onDone }: { fr: string; ru: string; onDone: (ok: boolean) => void }) {
  const c = useColors();
  const [pool] = useState(() => scrambled(fr).map((w, i) => ({ w, i })));
  const [built, setBuilt] = useState<number[]>([]);
  const [res, setRes] = useState<boolean | null>(null);
  const target = fr.split(/\s+/);
  const add = (i: number) => {
    if (res !== null) return;
    const next = [...built, i];
    setBuilt(next);
    if (next.length === target.length) {
      const ok = next.map((k) => pool[k].w).join(' ') === fr;
      setRes(ok);
      onDone(ok);
      if (ok) sayFrench(fr);
    }
  };
  const remove = (pos: number) => { if (res === null) setBuilt(built.filter((_, p) => p !== pos)); };
  const retry = () => { setBuilt([]); setRes(null); };
  return (
    <ItemBox>
      <Text style={[styles.q, { color: c.ink }]}>{ru}</Text>
      <View style={[styles.built, { borderColor: res === null ? c.line : res ? c.ok : c.danger, backgroundColor: res ? c.okBg : res === false ? c.dangerBg : c.surface }]}>
        {built.length ? built.map((k, pos) => (
          <Pressable key={pos} onPress={() => remove(pos)} style={[styles.chip, { backgroundColor: c.soft }]}>
            <Text style={{ color: c.ink, fontWeight: '600', fontSize: 15 }}>{pool[k].w}</Text>
          </Pressable>
        )) : <Text style={{ color: c.muted, fontSize: 14, paddingVertical: 8 }}>Нажимайте на слова по порядку</Text>}
      </View>
      {res === null ? (
        <View style={styles.chips}>
          {pool.map((p, k) => built.includes(k) ? null : (
            <Pressable key={k} onPress={() => add(k)} accessibilityRole="button" style={({ pressed }) => [styles.chip, { backgroundColor: pressed ? c.soft : c.chip }]}>
              <Text style={{ color: c.ink, fontWeight: '600', fontSize: 15 }}>{p.w}</Text>
            </Pressable>
          ))}
        </View>
      ) : (
        <View style={styles.exHead}>
          <Text style={{ color: res ? c.ok : c.danger, fontWeight: '700', fontSize: 15, flex: 1 }}>{res ? 'Верно' : fr}</Text>
          <Speak fr={fr} />
          {res ? null : <Button title="Ещё раз" kind="text" onPress={retry} />}
        </View>
      )}
    </ItemBox>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, gap: 14, paddingBottom: 32 },
  h1: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5, marginTop: 2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  badge: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  gap: { gap: 10 },
  label: { fontSize: 13, fontWeight: '700' },
  cardTitle: { fontSize: 18, fontWeight: '700', letterSpacing: -0.2 },
  body: { fontSize: 15, lineHeight: 22, flex: 1 },
  bullet: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dot: { width: 6, height: 6, borderRadius: 3, marginTop: 8 },
  example: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 10 },
  textLine: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  wordRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 11 },
  exHead: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  item: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, gap: 8 },
  q: { fontSize: 16, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  drill: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 6 },
  drillItem: { flexDirection: 'row', alignItems: 'center', gap: 6, borderRadius: 12, paddingVertical: 6, paddingLeft: 12, paddingRight: 6 },
  chip: { borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14, borderWidth: 1.5, borderColor: 'transparent' },
  form: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  input: { flex: 1, minWidth: 0, borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10, fontSize: 17 },
  okBtn: { minHeight: 44, paddingHorizontal: 18 },
  built: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, borderWidth: 1.5, borderRadius: 14, padding: 8, minHeight: 52 },
});
