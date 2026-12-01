import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { checkWriting, type Card, type WriteResult } from '../logic';
import { sayFrench } from '../speech';
import { shadow, useColors } from '../theme';
import { Button } from '../ui';

const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'î', 'ï', 'ô', 'ë', 'œ', "'"];

/**
 * "Знаю" on a Russian card: the word counts only once it is written in French.
 * onDone(true) when it was right (accents forgiven), onDone(false) when wrong or "Не помню";
 * onClose when the sheet is closed without an answer (nothing changes).
 */
export function CheckSheet({ card, onDone, onClose }: { card: Card; onDone: (knew: boolean) => void; onClose: () => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [sel, setSel] = useState({ start: 0, end: 0 });
  const [result, setResult] = useState<WriteResult | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => { const t = setTimeout(() => input.current?.focus(), 250); return () => clearTimeout(t); }, []);

  const ok = result === 'exact' || result === 'accents';
  const check = () => {
    if (result) { onDone(ok); return; }
    if (!text.trim()) { input.current?.focus(); return; }
    const r = checkWriting(card.fr, text);
    setResult(r);
    sayFrench(card.fr); // inside the tap, so browsers allow the sound
  };
  const giveUp = () => { setGaveUp(true); setResult('wrong'); sayFrench(card.fr); };
  const insert = (ch: string) => {
    if (result) return;
    setText(text.slice(0, sel.start) + ch + text.slice(sel.end));
    const p = sel.start + ch.length;
    setSel({ start: p, end: p });
    input.current?.focus();
  };

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={result ? check : onClose} accessibilityLabel="Закрыть" />
        <View style={[styles.sheet, shadow, { backgroundColor: c.surface, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <ScrollView contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled" bounces={false}>
            <View style={styles.head}>
              <Text style={{ color: c.muted, fontSize: 15, fontWeight: '600', flex: 1 }}>Напишите по-французски</Text>
              {result ? null : (
                <Pressable onPress={onClose} accessibilityLabel="Закрыть" hitSlop={8} style={[styles.close, { backgroundColor: c.chip }]}>
                  <Ionicons name="close" size={18} color={c.ink} />
                </Pressable>
              )}
            </View>
            <Text style={[styles.word, { color: c.ink }]}>{card.ru}</Text>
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
              placeholder="По-французски"
              placeholderTextColor={c.muted}
              returnKeyType="done"
              onSubmitEditing={check}
              submitBehavior="submit"
              accessibilityLabel="Ответ по-французски"
              style={[styles.input, { color: c.ink, backgroundColor: c.bg, borderColor: result ? (ok ? c.accent : c.danger) : c.line }]}
            />
            {result ? (
              <View style={[styles.res, { backgroundColor: ok ? c.soft : c.dangerBg }]}>
                <View style={styles.row}>
                  <Ionicons name={gaveUp ? 'eye' : ok ? 'checkmark-circle' : 'close-circle'} size={22} color={ok ? c.accent : c.danger} />
                  <Text style={{ color: ok ? c.accent : c.danger, fontSize: 16, fontWeight: '700', flex: 1 }}>
                    {gaveUp ? 'Ответ' : result === 'exact' ? 'Верно' : result === 'accents' ? 'Верно, но с акцентами' : 'Неправильно'}
                  </Text>
                </View>
                <View style={styles.row}>
                  <Text style={{ color: c.ink, fontSize: 22, fontWeight: '800', flex: 1 }}>{card.fr}</Text>
                  <Pressable onPress={() => sayFrench(card.fr)} accessibilityLabel="Произнести" hitSlop={8} style={[styles.speak, { backgroundColor: c.surface }]}>
                    <Ionicons name="volume-high" size={20} color={c.accent} />
                  </Pressable>
                </View>
                {card.say ? <Text style={{ color: c.ink }}>{card.say}</Text> : null}
                {!ok && text.trim() ? <Text style={{ color: c.muted, textDecorationLine: 'line-through' }}>{text}</Text> : null}
                <Text style={{ color: c.muted, fontSize: 14 }}>{ok ? 'Засчитано как «знаю»' : 'Слово вернётся через несколько карточек'}</Text>
              </View>
            ) : (
              <View style={styles.accents}>
                {ACCENTS.map((ch) => (
                  <Pressable key={ch} onPress={() => insert(ch)} accessibilityLabel={'Вставить ' + ch}
                    style={({ pressed }) => [styles.acc, { backgroundColor: pressed ? c.soft : c.surface, borderColor: c.line }]}>
                    <Text style={{ color: c.ink, fontSize: 18 }}>{ch}</Text>
                  </Pressable>
                ))}
              </View>
            )}
            <Button title={result ? 'Дальше' : 'Проверить'} icon={result ? 'arrow-forward' : 'checkmark'} onPress={check} />
            {result ? null : <Button title="Не помню" kind="text" icon="eye-outline" onPress={giveUp} />}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,20,30,0.35)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, maxHeight: '92%', width: '100%', maxWidth: 560, alignSelf: 'center' },
  head: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  word: { fontSize: 30, fontWeight: '800', letterSpacing: -0.4 },
  input: { borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 18 },
  accents: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  acc: { minWidth: 44, height: 44, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  res: { borderRadius: 18, padding: 16, gap: 6 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  speak: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
