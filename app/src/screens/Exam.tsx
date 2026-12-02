import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ask } from '../dialog';
import { checkWriting, examGrade, plural, shuffle, spellDiff, writingNote, type Card } from '../logic';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { BackLink, Bar, Button } from '../ui';
import { AnswerBox } from '../answerBox';

type Answer = { card: Card; typed: string; writeOk: boolean };

/**
 * Exam on an own set: every word shown in Russian, the student writes it in French.
 * One attempt per word; right after it the answer is shown (and the right word is said on a mistake),
 * the results come at the end and missed words go back to learning.
 */
export function Exam({ setId, title, cards, onClose }: { setId: string; title: string; cards: Card[]; onClose: () => void }) {
  const { saveExam } = useStore();
  const c = useColors();
  const [order, setOrder] = useState(() => shuffle(cards));
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [shown, setShown] = useState<Answer | null>(null); // the word just answered, with its marks
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const saved = useRef(false);

  const card = order[i];
  const finished = i >= order.length;

  const next = (gaveUp = false) => {
    if (!card) return;
    const typed = gaveUp ? '' : text.trim();
    const writeOk = !gaveUp && checkWriting(card.fr, typed) !== 'wrong';
    const ans = { card, typed, writeOk };
    setAnswers((a) => [...a, ans]);
    setShown(ans);
    // A mistake: say the right word at once (from the tap, so browsers allow the sound).
    if (!writeOk) sayFrench(card.fr);
  };
  /** From the marks of one word to the next word (or the results). */
  const goOn = () => {
    setShown(null);
    setI((n) => n + 1);
    setText('');
    setTimeout(() => input.current?.focus(), 50);
  };
  const canNext = !!text.trim();

  // Results: save once, the missed words go back to learning.
  const missed = useMemo(() => answers.filter((a) => !a.writeOk), [answers]);
  useEffect(() => {
    if (!finished || saved.current || !answers.length) return;
    saved.current = true;
    saveExam(setId, answers.length - missed.length, answers.length, missed.map((a) => a.card));
  }, [finished, answers, missed, saveExam, setId]);

  const leave = () => {
    if (finished || (!answers.length && !text)) { onClose(); return; }
    ask('Прервать экзамен?', 'Результат не сохранится.', 'Прервать', onClose);
  };
  const again = () => {
    saved.current = false;
    setOrder(shuffle(cards));
    setAnswers([]);
    setI(0);
  };

  if (finished) {
    const right = answers.length - missed.length;
    const grade = examGrade(right, answers.length);
    const tone = grade >= 4 ? c.ok : grade === 3 ? c.ink : c.danger;
    const toneBg = grade >= 4 ? c.okBg : grade === 3 ? c.chip : c.dangerBg;
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <BackLink label={title} onPress={onClose} />
        <View style={[styles.result, shadow, { backgroundColor: c.surface, borderColor: c.line }]}>
          <View style={[styles.grade, { backgroundColor: toneBg }]}>
            <Text style={{ color: tone, fontSize: 40, fontWeight: '800' }}>{grade}</Text>
          </View>
          <Text style={[styles.resTitle, { color: c.ink }]}>Оценка {grade}</Text>
          <Text style={{ color: c.muted, fontSize: 15 }}>{right} из {plural(answers.length, 'слова', 'слов', 'слов')} без ошибок</Text>
          <View style={{ alignSelf: 'stretch', marginTop: 4 }}><Bar value={answers.length ? right / answers.length : 0} /></View>
          {missed.length ? (
            <View style={[styles.back, { backgroundColor: c.bg }]}>
              <Ionicons name="refresh" size={18} color={c.ink} />
              <Text style={{ color: c.ink, fontSize: 14, flex: 1 }}>{plural(missed.length, 'слово снова', 'слова снова', 'слов снова')} в изучении</Text>
            </View>
          ) : null}
        </View>

        {missed.length ? <Text style={[styles.section, { color: c.ink }]}>Ошибки · {missed.length}</Text> : null}
        {missed.map((a, k) => (
          <View key={'m' + k} style={[styles.mistake, { backgroundColor: c.surface, borderColor: c.line }]}>
            <View style={styles.frRow}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: c.muted, fontSize: 14 }}>{a.card.ru}</Text>
                <Text style={{ color: c.ok, fontSize: 20, fontWeight: '800' }}>{a.card.fr}</Text>
                {a.card.say ? <Text style={{ color: c.muted, fontSize: 14 }}>{a.card.say}</Text> : null}
              </View>
              <Pressable onPress={() => sayFrench(a.card.fr)} hitSlop={8} accessibilityLabel={'Послушать ' + a.card.fr} style={[styles.speak, { backgroundColor: c.okBg }]}>
                <Ionicons name="volume-high" size={20} color={c.ok} />
              </Pressable>
            </View>
            {!a.writeOk ? (
              <View style={[styles.wrong, { backgroundColor: c.dangerBg }]}>
                <Ionicons name="create-outline" size={17} color={c.danger} />
                <Text style={{ color: c.ink, fontSize: 15, flex: 1 }}>Вы написали: {a.typed
                  ? spellDiff(a.card.fr, a.typed).got.map((g, n) => <Text key={n} style={g.ok ? null : { color: c.danger, fontWeight: '800', textDecorationLine: 'underline' }}>{g.t}</Text>)
                  : 'нет ответа'}{writingNote(a.card.fr, a.typed) ? '\n' + writingNote(a.card.fr, a.typed) : ''}</Text>
              </View>
            ) : null}
          </View>
        ))}

        {answers.length > missed.length ? <Text style={[styles.section, { color: c.ink }]}>Без ошибок · {answers.length - missed.length}</Text> : null}
        {answers.length > missed.length ? (
          <View style={[styles.list, { backgroundColor: c.surface, borderColor: c.line }]}>
            {answers.filter((a) => !missed.includes(a)).map((a, k) => (
              <View key={'r' + k} style={[styles.ansRow, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <Text style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}>{a.card.fr}</Text>
                  <Text style={{ color: c.muted, fontSize: 14 }}>{a.card.ru}</Text>
                </View>
                <Mark ok={a.writeOk} label="Написание" />
              </View>
            ))}
          </View>
        ) : null}

        <Button title="Готово" icon="checkmark" onPress={onClose} />
        <Button title="Пройти ещё раз" kind="text" icon="refresh" onPress={again} style={{ alignSelf: 'center' }} />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <View style={styles.top}>
        <BackLink label="Прервать" onPress={leave} />
        <Text style={{ color: c.muted, fontSize: 15, fontWeight: '600' }}>{i + 1} / {order.length}</Text>
      </View>
      <Bar value={i / order.length} height={4} />

      <View style={[styles.prompt, shadow, { backgroundColor: c.surface, borderColor: c.line }]}>
        <Text style={{ color: c.muted, fontSize: 14, fontWeight: '600' }}>Экзамен · {title}</Text>
        <Text style={[styles.word, { color: c.ink }]}>{card.ru}</Text>
        <Text style={{ color: c.muted, fontSize: 14 }}>Одна попытка</Text>
      </View>

      {shown ? <Feedback a={shown} onNext={goOn} last={i + 1 === order.length} /> : <>
      <View style={styles.step}>
        <Text style={[styles.stepTitle, { color: c.ink }]}>Напишите по-французски</Text>
        <TextInput
          ref={input}
          value={text}
          onChangeText={setText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          placeholder="Введите слово"
          placeholderTextColor={c.muted}
          returnKeyType="done"
          onSubmitEditing={() => canNext && next()}
          submitBehavior="submit"
          accessibilityLabel="Ответ по-французски"
          style={[styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: focused ? c.accent : c.line }]}
        />
      </View>

      <View style={styles.actions}>
        <Button title="Не знаю" kind="ghost" onPress={() => next(true)} style={{ flex: 1 }} />
        <Button title="Проверить" onPress={() => next()} disabled={!canNext} style={{ flex: 1.3 }} />
      </View>
      </>}
    </ScrollView>
  );
}

/** Right after a word: was it said right, was it written right, and the right answer. */
function Feedback({ a, onNext, last }: { a: Answer; onNext: () => void; last: boolean }) {
  const accents = a.writeOk && checkWriting(a.card.fr, a.typed) === 'accents';
  const status = a.writeOk ? (accents ? 'Верно, проверьте акценты' : 'Верно') : a.typed ? 'Неправильно' : 'Правильный ответ';
  return (
    <View style={{ gap: 14 }} accessibilityLiveRegion="polite">
      <AnswerBox card={a.card} ok={a.writeOk} status={status} icon={a.writeOk ? 'checkmark' : a.typed ? 'close' : 'eye-outline'} typed={a.typed} />
      <Button title={last ? 'Итоги' : 'Следующее слово'} icon="arrow-forward" onPress={onNext} />
    </View>
  );
}

function Mark({ ok, label }: { ok: boolean; label: string }) {
  const c = useColors();
  return (
    <View style={[styles.mark, { backgroundColor: ok ? c.okBg : c.dangerBg }]} accessibilityLabel={`${label}: ${ok ? 'верно' : 'ошибка'}`}>
      <Ionicons name={ok ? 'checkmark' : 'close'} size={16} color={ok ? c.ok : c.danger} />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40, gap: 14 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  prompt: { borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 28, paddingHorizontal: 20, alignItems: 'center', gap: 10 },
  word: { fontSize: 30, fontWeight: '800', letterSpacing: -0.4, textAlign: 'center' },
  step: { gap: 8 },
  stepTitle: { fontSize: 15, fontWeight: '700' },
  input: {
    borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 15, fontSize: 20, fontWeight: '600',
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  actions: { flexDirection: 'row', gap: 10, marginTop: 4 },
  result: { borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, padding: 20, alignItems: 'center', gap: 8 },
  grade: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  resTitle: { fontSize: 24, fontWeight: '800' },
  back: { flexDirection: 'row', alignItems: 'center', gap: 10, alignSelf: 'stretch', borderRadius: 14, padding: 12, marginTop: 6 },
  list: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingVertical: 2 },
  ansRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 12 },
  frRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  section: { fontSize: 18, fontWeight: '800', marginTop: 6 },
  mistake: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 10 },
  wrong: { flexDirection: 'row', alignItems: 'center', gap: 8, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9 },
  speak: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  mark: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
