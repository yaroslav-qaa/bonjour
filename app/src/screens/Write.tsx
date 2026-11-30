import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { checkWriting, shuffle, writeItems, type StudyCard, type WriteResult } from '../logic';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { Button, Header } from '../ui';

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
      <Header title="Письмо" subtitle={`Верно ${score.right} из ${score.total}`}
        right={<Button title="Пропустить" kind="text" icon="play-skip-forward-outline" onPress={next} />} />
      <View style={[styles.card, shadow, { backgroundColor: c.surface, borderColor: c.line }]}>
        <Text style={[styles.tag, { color: c.accent, backgroundColor: c.soft }]}>НАПИШИТЕ ПО-ФРАНЦУЗСКИ</Text>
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
          style={[styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: result ? (ok ? c.accent : c.danger) : c.line }]}
        />
        <Button title={result ? 'Дальше' : 'Проверить'} onPress={check} disabled={!item} style={{ paddingHorizontal: 18 }} />
      </View>
      <View style={styles.accents}>
        {ACCENTS.map((ch) => (
          <Pressable key={ch} onPress={() => insert(ch)} style={({ pressed }) => [styles.acc, { backgroundColor: pressed ? c.soft : c.surface, borderColor: c.line }]} accessibilityLabel={'Вставить ' + ch}>
            <Text style={{ color: c.ink, fontSize: 18 }}>{ch}</Text>
          </Pressable>
        ))}
      </View>
      {result && item ? (
        <View style={[styles.res, { backgroundColor: ok ? c.soft : c.dangerBg }]}>
          <View style={styles.resRow}>
            <Ionicons name={ok ? 'checkmark-circle' : 'close-circle'} size={22} color={ok ? c.accent : c.danger} />
            <Text style={{ color: ok ? c.accent : c.danger, fontSize: 16, fontWeight: '700', flex: 1 }}>
              {result === 'exact' ? 'Верно' : result === 'accents' ? 'Верно, но проверьте акценты' : 'Неправильно'}
            </Text>
          </View>
          <View style={styles.resRow}>
            <Text style={{ color: c.ink, fontSize: 22, fontWeight: '800', flex: 1 }}>{item.fr}</Text>
            <Pressable onPress={() => sayFrench(item.fr)} accessibilityLabel="Произнести" hitSlop={8} style={[styles.speak, { backgroundColor: c.surface }]}>
              <Ionicons name="volume-high" size={20} color={c.accent} />
            </Pressable>
          </View>
          {item.card.say ? <Text style={{ color: c.ink }}>{item.card.say}{item.card.note ? ' ' + item.card.note : ''}</Text> : null}
          {!ok ? <Text style={{ color: c.muted }}>Вы написали: {text}</Text> : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, gap: 14, paddingBottom: 32 },
  card: { borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, paddingTop: 56, paddingBottom: 32, paddingHorizontal: 20, alignItems: 'center' },
  tag: { position: 'absolute', top: 18, left: 18, fontSize: 11, fontWeight: '700', letterSpacing: 1, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden' },
  word: { fontSize: 32, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5 },
  form: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, minWidth: 0, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 18 },
  accents: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  acc: { minWidth: 44, height: 44, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  res: { borderRadius: 18, padding: 16, gap: 6 },
  resRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  speak: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
