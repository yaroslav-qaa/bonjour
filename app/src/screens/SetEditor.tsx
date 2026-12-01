import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState, type ReactNode } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ask, tell } from '../dialog';
import { fillWord, importConfigured } from '../importApi';
import { cleanCard, keyOf, LEARNED_AT, plural, step, type Card } from '../logic';
import { ListenButton } from '../listen';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { BackLink, Button, Card as Box, SectionTitle } from '../ui';

/** Edit one of the person's own sets (made from a photo or file): rename it, change, delete and add words. */
type Listen = { bar: ReactNode; play: (id: string, title: string, cards: Card[]) => void; playing: (id: string) => boolean };

export function SetEditor({ id, onClose, listen }: { id: string; onClose: () => void; listen?: Listen }) {
  const { state, updateSet, deleteSet } = useStore();
  const c = useColors();
  const set = state.custom.find((s) => s.id === id);
  const [title, setTitle] = useState(set?.title ?? '');
  const [editing, setEditing] = useState<number | 'new' | null>(null);

  useEffect(() => { if (!set) onClose(); }, [set, onClose]);
  if (!set) return null;

  const saveTitle = () => {
    const t = title.trim();
    if (!t) { setTitle(set.title); return; }
    if (t !== set.title) updateSet(id, { title: t });
  };
  const removeWord = (i: number) => {
    const w = set.cards[i];
    ask('Удалить слово?', `«${w.fr}» — ${w.ru}`, 'Удалить', () => updateSet(id, { cards: set.cards.filter((_, j) => j !== i) }));
  };
  const saveWord = (card: Card) => {
    if (editing === 'new') {
      updateSet(id, { cards: [card, ...set.cards] });
    } else if (typeof editing === 'number') {
      const old = set.cards[editing];
      updateSet(id, { cards: set.cards.map((x, j) => (j === editing ? card : x)) }, [old, card]);
    }
    setEditing(null);
  };
  const removeSet = () =>
    ask('Удалить набор?', `«${set.title}» и ${plural(set.cards.length, 'слово', 'слова', 'слов')} в нём.`, 'Удалить', () => { deleteSet(id); onClose(); });

  const others = (i: number | 'new') => new Set(set.cards.filter((_, j) => j !== i).map(keyOf));

  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <BackLink label="Мои наборы" onPress={() => { saveTitle(); onClose(); }} />
      <TextInput
        value={title}
        onChangeText={setTitle}
        onBlur={saveTitle}
        onSubmitEditing={saveTitle}
        returnKeyType="done"
        placeholder="Название набора"
        placeholderTextColor={c.muted}
        accessibilityLabel="Название набора"
        style={[styles.title, { color: c.ink, borderBottomColor: c.line }]}
      />
      <View style={styles.countRow}>
        <Text style={{ color: c.muted, fontSize: 15, flex: 1 }}>{plural(set.cards.length, 'слово', 'слова', 'слов')}</Text>
        {listen && set.cards.length ? (
          <ListenButton playing={listen.playing('set:' + id)} title={set.title} onPress={() => listen.play('set:' + id, set.title, set.cards)} />
        ) : null}
      </View>
      {listen?.bar}

      <Pressable accessibilityRole="button" onPress={() => setEditing('new')}
        style={({ pressed }) => [styles.add, { borderColor: c.accent, backgroundColor: pressed ? c.soft : c.surface }]}>
        <Ionicons name="add" size={22} color={c.accent} />
        <Text style={{ color: c.accent, fontSize: 16, fontWeight: '700' }}>Добавить слово</Text>
      </Pressable>

      <SectionTitle>Слова</SectionTitle>
      <Box style={{ paddingVertical: 2 }}>
        {set.cards.length ? set.cards.map((w, i) => {
          const learned = step(state.progress, w) >= LEARNED_AT;
          return (
            <View key={keyOf(w) + i} style={[styles.word, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
              <Pressable style={{ flex: 1, minWidth: 0 }} onPress={() => setEditing(i)} accessibilityRole="button" accessibilityLabel={'Изменить ' + w.fr}>
                <View style={styles.frRow}>
                  <Text style={[styles.fr, { color: c.ink }]} numberOfLines={2}>{w.fr}</Text>
                  {learned ? <Ionicons name="checkmark-circle" size={16} color={c.accent} /> : null}
                </View>
                <Text style={{ color: c.muted, fontSize: 14 }} numberOfLines={2}>{w.ru}</Text>
                {w.say ? <Text style={{ color: c.accent, fontSize: 13 }} numberOfLines={1}>{w.say}</Text> : null}
              </Pressable>
              <Pressable onPress={() => sayFrench(w.fr)} accessibilityLabel={'Произнести ' + w.fr} hitSlop={6} style={styles.icon}>
                <Ionicons name="volume-medium-outline" size={20} color={c.accent} />
              </Pressable>
              <Pressable onPress={() => removeWord(i)} accessibilityLabel={'Удалить ' + w.fr} hitSlop={6} style={styles.icon}>
                <Ionicons name="trash-outline" size={19} color={c.muted} />
              </Pressable>
            </View>
          );
        }) : (
          <Text style={{ color: c.muted, padding: 16, textAlign: 'center' }}>Пока пусто</Text>
        )}
      </Box>

      <Button title="Удалить набор" kind="text" icon="trash-outline" onPress={removeSet} style={{ marginTop: 18, alignSelf: 'center' }} />

      {editing !== null ? (
        <WordSheet
          word={editing === 'new' ? null : set.cards[editing]}
          taken={others(editing)}
          onSave={saveWord}
          onDelete={typeof editing === 'number' ? () => { const i = editing; setEditing(null); removeWord(i); } : undefined}
          onClose={() => setEditing(null)}
        />
      ) : null}
    </ScrollView>
  );
}

/** Bottom sheet with the fields of one word. For a new word the service can fill in the rest from the French. */
function WordSheet({ word, taken, onSave, onDelete, onClose }: {
  word: Card | null; taken: Set<string>; onSave: (c: Card) => void; onDelete?: () => void; onClose: () => void;
}) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const [fr, setFr] = useState(word?.fr ?? '');
  const [ru, setRu] = useState(word?.ru ?? '');
  const [say, setSay] = useState(word?.say ?? '');
  const [note, setNote] = useState(word?.note ?? '');
  const [busy, setBusy] = useState(false);

  const card = cleanCard({ fr, ru, say, note });
  const dup = !!card && taken.has(keyOf(card));
  const fill = async () => {
    if (!fr.trim() || busy) return;
    setBusy(true);
    try {
      const w = await fillWord(fr.trim());
      if (!w) { tell('Не получилось', 'Проверьте написание слова.'); return; }
      setFr(w.fr || fr); setRu(w.ru || ru); setSay(w.say || ''); setNote(w.note || '');
    } catch (e) {
      tell('Не получилось', e instanceof Error ? e.message : '');
    } finally {
      setBusy(false);
    }
  };

  const field = (label: string, value: string, set: (v: string) => void, opts: { big?: boolean; placeholder?: string } = {}) => (
    <View style={{ gap: 6 }}>
      <Text style={{ color: c.muted, fontSize: 13, fontWeight: '600' }}>{label}</Text>
      <TextInput
        value={value} onChangeText={set} placeholder={opts.placeholder} placeholderTextColor={c.muted}
        autoCapitalize="none" autoCorrect={false} accessibilityLabel={label}
        style={[styles.input, opts.big && { fontSize: 20, fontWeight: '700' }, { color: c.ink, borderColor: c.line, backgroundColor: c.bg }]}
      />
    </View>
  );

  return (
    <Modal transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Закрыть" />
        <View style={[styles.sheet, shadow, { backgroundColor: c.surface, paddingBottom: Math.max(insets.bottom, 16) + 8 }]}>
          <ScrollView contentContainerStyle={{ gap: 14 }} keyboardShouldPersistTaps="handled" bounces={false}>
            <View style={styles.sheetHead}>
              <Text style={[styles.sheetTitle, { color: c.ink }]} accessibilityRole="header">{word ? 'Слово' : 'Новое слово'}</Text>
              <Pressable onPress={onClose} accessibilityLabel="Закрыть" hitSlop={8} style={[styles.close, { backgroundColor: c.chip }]}>
                <Ionicons name="close" size={18} color={c.ink} />
              </Pressable>
            </View>
            {field('По-французски', fr, setFr, { big: true, placeholder: 'La pomme' })}
            {!word && importConfigured ? (
              <Pressable onPress={fill} disabled={!fr.trim() || busy} accessibilityRole="button"
                style={({ pressed }) => [styles.fill, { backgroundColor: c.soft, opacity: !fr.trim() ? 0.5 : pressed ? 0.7 : 1 }]}>
                {busy ? <ActivityIndicator size="small" color={c.accent} /> : <Ionicons name="sparkles-outline" size={17} color={c.accent} />}
                <Text style={{ color: c.accent, fontWeight: '700' }}>Заполнить автоматически</Text>
              </Pressable>
            ) : null}
            {field('Перевод', ru, setRu, { placeholder: 'Яблоко' })}
            {field('Произношение', say, setSay, { placeholder: 'Ла пом' })}
            {field('Подсказка', note, setNote, { placeholder: 'Необязательно' })}
            {dup ? <Text style={{ color: c.danger }}>Такое слово уже есть в наборе.</Text> : null}
            <Button title="Сохранить" icon="checkmark" onPress={() => card && !dup && onSave(card)} disabled={!card || dup} />
            {onDelete ? <Button title="Удалить слово" kind="text" icon="trash-outline" onPress={onDelete} /> : null}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  title: { fontSize: 30, fontWeight: '800', letterSpacing: -0.5, paddingVertical: 6, borderBottomWidth: StyleSheet.hairlineWidth, marginTop: 8 },
  countRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  add: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1.5, borderStyle: 'dashed', borderRadius: 16, paddingVertical: 14, marginTop: 18 },
  word: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 12 },
  frRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  fr: { fontSize: 17, fontWeight: '700', flexShrink: 1 },
  icon: { padding: 8 },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(20,20,30,0.35)' },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, maxHeight: '92%', width: '100%', maxWidth: 560, alignSelf: 'center' },
  sheetHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sheetTitle: { fontSize: 24, fontWeight: '800' },
  close: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 12, fontSize: 17 },
  fill: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 12, paddingVertical: 11 },
});
