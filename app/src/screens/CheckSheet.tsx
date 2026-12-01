import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { checkWriting, LEARNED_AT, type Card, type WriteResult } from '../logic';
import { sayFrench } from '../speech';
import { shadow, useColors } from '../theme';
import { Button } from '../ui';

/**
 * "Знаю" on a Russian card: the word counts only once it is written in French.
 * onDone(true) when it was right (accents forgiven), onDone(false) when wrong or "Не помню";
 * onClose when the sheet is closed without an answer (nothing changes).
 */
export function CheckSheet({ card, step, onDone, onClose }: { card: Card; step: number; onDone: (knew: boolean) => void; onClose: () => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [focused, setFocused] = useState(false);
  const [result, setResult] = useState<WriteResult | null>(null);
  const [gaveUp, setGaveUp] = useState(false);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  useEffect(() => { const t = setTimeout(() => input.current?.focus(), 250); return () => clearTimeout(t); }, []);

  const ok = result === 'exact' || result === 'accents';
  const check = () => {
    if (result) { onDone(ok); return; }
    if (!text.trim()) { input.current?.focus(); return; }
    setResult(checkWriting(card.fr, text));
    sayFrench(card.fr); // inside the tap, so browsers allow the sound
  };
  const giveUp = () => { setGaveUp(true); setResult('wrong'); sayFrench(card.fr); };

  const status = gaveUp ? 'Правильный ответ' : result === 'exact' ? 'Верно' : result === 'accents' ? 'Верно, проверьте акценты' : 'Неправильно';
  const tone = ok ? c.ok : c.danger;
  // A word is learned after LEARNED_AT right answers in a row; a wrong one starts the count again.
  const after = ok ? Math.max(step, 0) + 1 : 0;
  const foot = !ok ? 'Счёт начнётся заново, слово вернётся в конце'
    : step >= LEARNED_AT ? 'Повторение засчитано'
    : after >= LEARNED_AT ? 'Слово выучено'
    : `Правильно ${after} из ${LEARNED_AT} до «Выучено»`;

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={result ? check : onClose} accessibilityLabel="Закрыть" />
        <View style={[styles.sheet, shadow, { backgroundColor: c.surface, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <View style={[styles.handle, { backgroundColor: c.line }]} />
          <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled" bounces={false}>
            <View style={styles.head}>
              <View style={[styles.pill, { backgroundColor: c.soft }]}>
                <Text style={{ color: c.accent, fontSize: 13, fontWeight: '700' }}>RU → FR</Text>
              </View>
              {result ? null : (
                <Pressable onPress={onClose} accessibilityLabel="Закрыть" hitSlop={10} style={[styles.close, { backgroundColor: c.chip }]}>
                  <Ionicons name="close" size={18} color={c.ink} />
                </Pressable>
              )}
            </View>

            <View style={styles.prompt}>
              <Text style={{ color: c.muted, fontSize: 15 }}>Как это по-французски?</Text>
              <Text style={[styles.word, { color: c.ink }]}>{card.ru}</Text>
            </View>

            {result ? (
              <View style={[styles.answer, { borderColor: ok ? c.ok : c.line, backgroundColor: ok ? c.okBg : c.bg }]}>
                <View style={styles.status}>
                  <View style={[styles.badge, { backgroundColor: tone }]}>
                    <Ionicons name={gaveUp ? 'eye-outline' : ok ? 'checkmark' : 'close'} size={18} color="#FFFFFF" />
                  </View>
                  <Text style={{ color: tone, fontSize: 15, fontWeight: '700', flex: 1 }}>{status}</Text>
                </View>
                <View style={styles.frRow}>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[styles.fr, { color: c.ink }]}>{card.fr}</Text>
                    {card.say ? <Text style={{ color: c.muted, fontSize: 15 }}>{card.say}</Text> : null}
                  </View>
                  <Pressable onPress={() => sayFrench(card.fr)} accessibilityLabel="Произнести" hitSlop={8} style={[styles.speak, { backgroundColor: c.surface }]}>
                    <Ionicons name="volume-high" size={20} color={ok ? c.ok : c.ink} />
                  </Pressable>
                </View>
                {!ok && text.trim() ? (
                  <View style={[styles.yours, { borderTopColor: c.line }]}>
                    <Text style={{ color: c.muted, fontSize: 14 }}>Ваш ответ</Text>
                    <Text style={{ color: c.ink, fontSize: 15, textDecorationLine: 'line-through', flexShrink: 1 }} numberOfLines={2}>{text.trim()}</Text>
                  </View>
                ) : null}
              </View>
            ) : (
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
                onSubmitEditing={check}
                submitBehavior="submit"
                accessibilityLabel="Ответ по-французски"
                style={[styles.input, { color: c.ink, backgroundColor: focused ? c.surface : c.bg, borderColor: focused ? c.accent : c.line }]}
              />
            )}

            {result ? (
              <>
                <View style={styles.progress} accessibilityLabel={`${Math.min(after, LEARNED_AT)} из ${LEARNED_AT}`}>
                  {Array.from({ length: LEARNED_AT }, (_, i) => (
                    <View key={i} style={[styles.dot, { backgroundColor: i < after ? c.ok : c.line }]} />
                  ))}
                </View>
                <Text style={[styles.foot, { color: c.muted }]}>{foot}</Text>
                <Button title="Дальше" icon="arrow-forward" onPress={check} />
              </>
            ) : (
              <View style={styles.actions}>
                <Button title="Не помню" kind="ghost" onPress={giveUp} style={{ flex: 1 }} />
                <Button title="Проверить" onPress={check} disabled={!text.trim()} style={{ flex: 1.3 }} />
              </View>
            )}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,20,30,0.35)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingHorizontal: 20, paddingTop: 10, maxHeight: '92%', width: '100%', maxWidth: 560, alignSelf: 'center' },
  handle: { width: 40, height: 5, borderRadius: 3, alignSelf: 'center', marginBottom: 6 },
  body: { gap: 18, paddingTop: 4 },
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 },
  pill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  prompt: { alignItems: 'center', gap: 6, paddingHorizontal: 8 },
  word: { fontSize: 28, fontWeight: '800', letterSpacing: -0.4, textAlign: 'center' },
  input: {
    borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 15, fontSize: 20, fontWeight: '600', textAlign: 'center',
    ...(Platform.OS === 'web' ? ({ outlineStyle: 'none' } as object) : null),
  },
  actions: { flexDirection: 'row', gap: 10 },
  answer: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 12 },
  status: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  frRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  fr: { fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  speak: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  yours: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12 },
  progress: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  dot: { width: 28, height: 6, borderRadius: 3 },
  foot: { fontSize: 14, textAlign: 'center', marginTop: -8, lineHeight: 20, paddingHorizontal: 12 },
});
