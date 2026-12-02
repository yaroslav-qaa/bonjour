import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ask } from '../dialog';
import { checkWriting, examGrade, plural, saidRight, shuffle, type Card } from '../logic';
import { listenOnce, micSupported } from '../mic';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { BackLink, Bar, Button } from '../ui';

type Answer = { card: Card; typed: string; heard: string[] | null; writeOk: boolean; sayOk: boolean | null };
type MicState = 'idle' | 'starting' | 'listening' | 'done' | 'retry';
type MicOff = '' | 'unsupported' | 'denied' | 'service' | 'skipped';

/**
 * Exam on an own set: every word shown in Russian, the student says it in French and writes it.
 * One attempt per word, no hints; the results come at the end and missed words go back to learning.
 */
export function Exam({ setId, title, cards, onClose }: { setId: string; title: string; cards: Card[]; onClose: () => void }) {
  const { saveExam } = useStore();
  const c = useColors();
  const [order, setOrder] = useState(() => shuffle(cards));
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [mic, setMic] = useState<MicState>('idle');
  const [heard, setHeard] = useState<string[] | null>(null);
  const [off, setOff] = useState<MicOff>(micSupported() ? '' : 'unsupported'); // why pronunciation isn't checked
  const micOff = !!off;
  const [problem, setProblem] = useState(''); // last recognizer error, shown with "Попробуйте ещё раз"
  const [fails, setFails] = useState(0); // failed tries on this word
  const stopRef = useRef<(() => void) | undefined>(undefined);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const saved = useRef(false);

  const card = order[i];
  const finished = i >= order.length;
  useEffect(() => () => stopRef.current?.(), []);

  const record = () => {
    if (mic === 'listening' || mic === 'starting') { stopRef.current?.(); return; }
    if (mic === 'done') return;
    const l = listenOnce('fr-FR', () => setMic((m) => (m === 'starting' ? 'listening' : m)));
    stopRef.current = l.stop;
    setMic('starting');
    l.done.then((r) => {
      stopRef.current = undefined;
      if (r.ok) { setHeard(r.alts); setMic('done'); setProblem(''); input.current?.focus(); return; }
      if (r.error === 'denied' || r.error === 'service') { setOff(r.error); setMic('idle'); return; }
      // Nothing heard is not an attempt: try again, or go on without the pronunciation.
      setProblem(r.error === 'nothing' ? 'Ничего не услышали' : 'Не получилось распознать' + (r.code ? ` (${r.code})` : ''));
      setFails((n) => n + 1);
      setMic('retry');
    });
  };

  const next = (gaveUp = false) => {
    if (!card) return;
    stopRef.current?.();
    const typed = gaveUp ? '' : text.trim();
    const writeOk = !gaveUp && checkWriting(card.fr, typed) !== 'wrong';
    const sayOk = micOff ? null : !gaveUp && !!heard && saidRight(card.fr, heard);
    setAnswers((a) => [...a, { card, typed, heard: gaveUp ? null : heard, writeOk, sayOk }]);
    setI((n) => n + 1);
    setText('');
    setHeard(null);
    setMic('idle');
    setProblem('');
    setFails(0);
  };
  const canNext = !!text.trim() && (micOff || mic === 'done');

  // Results: save once, the missed words go back to learning.
  const missed = useMemo(() => answers.filter((a) => !a.writeOk || a.sayOk === false), [answers]);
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

        <View style={[styles.list, { backgroundColor: c.surface, borderColor: c.line }]}>
          {answers.map((a, k) => {
            const ok = a.writeOk && a.sayOk !== false;
            return (
              <View key={k} style={[styles.ansRow, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                  <View style={styles.frRow}>
                    <Text style={{ color: c.ink, fontSize: 17, fontWeight: '700', flexShrink: 1 }}>{a.card.fr}</Text>
                    <Pressable onPress={() => sayFrench(a.card.fr)} hitSlop={8} accessibilityLabel={'Произнести ' + a.card.fr}>
                      <Ionicons name="volume-medium-outline" size={18} color={c.muted} />
                    </Pressable>
                  </View>
                  <Text style={{ color: c.muted, fontSize: 14 }}>{a.card.ru}</Text>
                  {!ok && !a.writeOk ? <Text style={{ color: c.danger, fontSize: 14 }}>Написано: {a.typed ? <Text style={{ textDecorationLine: 'line-through' }}>{a.typed}</Text> : 'нет ответа'}</Text> : null}
                  {!ok && a.sayOk === false ? <Text style={{ color: c.danger, fontSize: 14 }} numberOfLines={2}>Услышано: {a.heard?.[0] ?? 'нет ответа'}</Text> : null}
                </View>
                <Mark icon="mic-outline" ok={a.sayOk} label="Произношение" />
                <Mark icon="create-outline" ok={a.writeOk} label="Написание" />
              </View>
            );
          })}
        </View>

        <Button title="Готово" icon="checkmark" onPress={onClose} />
        <Button title="Пройти ещё раз" kind="text" icon="refresh" onPress={again} style={{ alignSelf: 'center' }} />
      </ScrollView>
    );
  }

  const micHint = off === 'denied' ? 'Нет доступа к микрофону. Разрешите его в настройках браузера. Произношение не проверяется'
    : off === 'service' ? 'Распознавание речи выключено. На iPhone включите «Диктовку»: Настройки > Основные > Клавиатура. Произношение не проверяется'
    : off === 'unsupported' ? 'Этот браузер не распознаёт речь. Произношение не проверяется'
    : off === 'skipped' ? 'Произношение не проверяется'
    : mic === 'starting' ? 'Подождите…'
    : mic === 'listening' ? 'Говорите'
    : mic === 'done' ? 'Записано'
    : mic === 'retry' ? problem + '. Нажмите и говорите, когда появится «Говорите»'
    : 'Нажмите и произнесите слово';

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

      <View style={styles.step}>
        <Text style={[styles.stepTitle, { color: c.ink }]}>1. Произнесите по-французски</Text>
        <View style={[styles.micRow, { backgroundColor: c.surface, borderColor: c.line }]}>
          <Pressable onPress={record} disabled={micOff || mic === 'done'} accessibilityRole="button" accessibilityLabel={mic === 'listening' ? 'Закончить запись' : 'Записать произношение'}
            style={({ pressed }) => [styles.mic, {
              backgroundColor: micOff ? c.chip : mic === 'done' ? c.chip : c.accent,
              opacity: pressed ? 0.8 : 1,
            }]}>
            {mic === 'starting' ? <ActivityIndicator color={c.onAccent} />
              : mic === 'listening' ? <Ionicons name="radio-button-on" size={26} color={c.onAccent} />
              : <Ionicons name={mic === 'done' ? 'checkmark' : micOff ? 'mic-off-outline' : 'mic'} size={26} color={micOff || mic === 'done' ? c.muted : c.onAccent} />}
          </Pressable>
          <Text style={{ color: mic === 'retry' ? c.danger : mic === 'listening' ? c.accent : c.muted, fontSize: 15, flex: 1, fontWeight: mic === 'listening' ? '700' : '400' }}>{micHint}</Text>
        </View>
        {mic === 'retry' && fails >= 2 ? (
          <Button title="Продолжить без произношения" kind="text" icon="mic-off-outline" onPress={() => { setOff('skipped'); setMic('idle'); }} style={{ alignSelf: 'flex-start' }} />
        ) : null}
      </View>

      <View style={styles.step}>
        <Text style={[styles.stepTitle, { color: c.ink }]}>2. Напишите по-французски</Text>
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
        <Button title={i + 1 === order.length ? 'Завершить' : 'Дальше'} onPress={() => next()} disabled={!canNext} style={{ flex: 1.3 }} />
      </View>
    </ScrollView>
  );
}

function Mark({ icon, ok, label }: { icon: 'mic-outline' | 'create-outline'; ok: boolean | null; label: string }) {
  const c = useColors();
  const color = ok === null ? c.muted : ok ? c.ok : c.danger;
  const bg = ok === null ? c.chip : ok ? c.okBg : c.dangerBg;
  return (
    <View style={[styles.mark, { backgroundColor: bg }]} accessibilityLabel={`${label}: ${ok === null ? 'не проверялось' : ok ? 'верно' : 'ошибка'}`}>
      <Ionicons name={icon} size={16} color={color} />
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
  micRow: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 12 },
  mic: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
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
  mark: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
});
