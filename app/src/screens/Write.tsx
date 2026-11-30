import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { checkWriting, shuffle, writeItems, type StudyCard, type WriteResult } from '../logic';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { Button } from '../ui';

type Item = { fr: string; ru: string; card: StudyCard };
const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'î', 'ï', 'ô', 'ë', 'œ', "'"];

export function WriteScreen() {
  const { enabledCards } = useStore();
  const c = useColors();
  const queue = useRef<Item[]>([]);
  const [item, setItem] = useState<Item | null>(null);
  const [text, setText] = useState('');
  const [sel, setSel] = useState({ start: 0, end: 0 });
  const [result, setResult] = useState<WriteResult | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  const next = () => {
    if (!queue.current.length) queue.current = shuffle(writeItems(enabledCards));
    setItem(queue.current.shift() ?? null);
    setText('');
    setSel({ start: 0, end: 0 });
    setResult(null);
  };

  // New queue when the chosen sets change.
  useEffect(() => {
    queue.current = [];
    next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabledCards]);

  const check = () => {
    if (!item) return;
    if (result) { next(); input.current?.focus(); return; }
    if (!text.trim()) { input.current?.focus(); return; }
    const r = checkWriting(item.fr, text);
    setResult(r);
    setScore((s) => ({ right: s.right + (r === 'wrong' ? 0 : 1), total: s.total + 1 }));
  };

  const insert = (ch: string) => {
    if (result) return;
    const v = text.slice(0, sel.start) + ch + text.slice(sel.end);
    setText(v);
    const p = sel.start + ch.length;
    setSel({ start: p, end: p });
    input.current?.focus();
  };

  const ok = result === 'exact' || result === 'accents';
  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <View style={styles.meta}>
        <Text style={{ color: c.muted, fontSize: 13 }}>Верно {score.right} из {score.total}</Text>
        <Button title="Пропустить" kind="ghost" onPress={next} style={styles.skip} />
      </View>
      <View style={[styles.card, shadow, { backgroundColor: c.surface }]}>
        <Text style={[styles.tag, { color: c.muted }]}>НАПИШИТЕ ПО-ФРАНЦУЗСКИ</Text>
        <Text style={[styles.word, { color: c.ink }]}>{item ? item.ru : 'Включите наборы во вкладке «Наборы»'}</Text>
      </View>
      <View style={styles.form}>
        <TextInput
          ref={input}
          value={text}
          onChangeText={setText}
          selection={sel}
          onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
          editable={!result}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          placeholder="Ваш ответ"
          placeholderTextColor={c.muted}
          returnKeyType="done"
          onSubmitEditing={check}
          submitBehavior="submit"
          accessibilityLabel="Ответ по-французски"
          style={[styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: result ? (ok ? c.accent : c.noFg) : c.line }]}
        />
        <Button title={result ? 'Дальше' : 'Проверить'} onPress={check} disabled={!item} />
      </View>
      <View style={styles.accents}>
        {ACCENTS.map((ch) => (
          <Pressable key={ch} onPress={() => insert(ch)} style={[styles.acc, { borderColor: c.line, backgroundColor: c.surface }]} accessibilityLabel={'Вставить ' + ch}>
            <Text style={{ color: c.ink, fontSize: 18 }}>{ch}</Text>
          </Pressable>
        ))}
      </View>
      {result && item ? (
        <View style={[styles.res, { backgroundColor: ok ? c.chip : c.noBg }]}>
          <Text style={{ color: ok ? c.ink : c.noFg, fontSize: 17, fontWeight: '700' }}>
            {result === 'exact' ? 'Верно!' : result === 'accents' ? 'Верно, но проверьте акценты' : 'Неправильно'}
          </Text>
          <View style={styles.resRow}>
            <Text style={{ color: ok ? c.ink : c.noFg, fontSize: 21, fontWeight: '700', flex: 1 }}>{item.fr}</Text>
            <Pressable onPress={() => sayFrench(item.fr)} accessibilityLabel="Произнести" hitSlop={8}>
              <Ionicons name="volume-high-outline" size={22} color={ok ? c.ink : c.noFg} />
            </Pressable>
          </View>
          {item.card.say ? <Text style={{ color: ok ? c.ink : c.noFg, opacity: 0.85 }}>{item.card.say}{item.card.note ? ' ' + item.card.note : ''}</Text> : null}
          {!ok ? <Text style={{ color: c.noFg, opacity: 0.85 }}>Вы написали: {text}</Text> : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, gap: 12, paddingBottom: 32 },
  meta: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  skip: { paddingVertical: 6, paddingHorizontal: 12 },
  card: { borderRadius: 22, paddingTop: 44, paddingBottom: 28, paddingHorizontal: 20, alignItems: 'center' },
  tag: { position: 'absolute', top: 16, left: 18, fontSize: 11, fontWeight: '600', letterSpacing: 1 },
  word: { fontSize: 30, fontWeight: '700', textAlign: 'center' },
  form: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, minWidth: 0, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 18 },
  accents: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  acc: { minWidth: 42, height: 42, borderRadius: 10, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  res: { borderRadius: 16, padding: 14, gap: 4 },
  resRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
});
