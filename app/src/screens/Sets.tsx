import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { TOPICS } from '../data/presets';
import { LEARNED_AT, plural, step, type CardSet, type StudyCard } from '../logic';
import { useStore } from '../store';
import { useColors } from '../theme';
import { Button, Card, SectionTitle } from '../ui';
import type { Review } from './Study';

export function SetsScreen({ onImport, onReview }: { onImport: () => void; onReview: (r: Review) => void }) {
  const { state, sets, allCards, setEnabled, deleteSet, resetProgress, resetTips } = useStore();
  const c = useColors();
  const off = new Set(state.disabled);
  const learned = (x: { fr: string; ru: string }) => step(state.progress, x) >= LEARNED_AT;

  let kn = 0, le = 0, nw = 0;
  for (const x of allCards) {
    const b = step(state.progress, x);
    if (b >= LEARNED_AT) kn++; else if (b >= 0) le++; else nw++;
  }
  const learnedCards: StudyCard[] = allCards.filter(learned);

  const custom = sets.filter((s) => s.custom);
  const groups = TOPICS.map((t) => ({ topic: t, sets: sets.filter((s) => !s.custom && s.topic === t) })).filter((g) => g.sets.length);

  const confirmDelete = (s: CardSet) =>
    Alert.alert('Удалить набор?', `«${s.title}» и ${plural(s.cards.length, 'слово', 'слова', 'слов')} в нём.`, [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => deleteSet(s.id) },
    ]);
  const confirmReset = () =>
    Alert.alert('Сбросить прогресс?', 'Все слова снова станут новыми. История дней и серия сохранятся.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Сбросить', style: 'destructive', onPress: resetProgress },
    ]);

  const row = (s: CardSet) => {
    const on = !off.has(s.id);
    const k = s.cards.filter(learned).length;
    return (
      <View key={s.id} style={[styles.set, { backgroundColor: c.surface, borderColor: on ? c.accent : 'transparent' }]}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[styles.setTitle, { color: c.ink }]} numberOfLines={1}>{s.title}</Text>
          <Text style={[styles.setSub, { color: c.muted }]} numberOfLines={1}>
            {[s.level, plural(s.cards.length, 'слово', 'слова', 'слов'), 'выучено ' + k].filter(Boolean).join(' · ')}
          </Text>
          <Text style={[styles.setSub, { color: c.muted }]} numberOfLines={1}>{s.cards.slice(0, 3).map((x) => x.fr).join(', ')}</Text>
        </View>
        {s.custom ? (
          <Pressable accessibilityLabel="Удалить набор" onPress={() => confirmDelete(s)} hitSlop={8} style={styles.icon}>
            <Ionicons name="trash-outline" size={20} color={c.muted} />
          </Pressable>
        ) : null}
        {k ? (
          <Pressable accessibilityLabel="Повторить выученные слова набора" hitSlop={8} style={styles.icon}
            onPress={() => onReview({ cards: s.cards.filter(learned).map((x) => ({ ...x, set: s.id })), label: 'Повторение · ' + s.title })}>
            <Ionicons name="refresh-outline" size={20} color={c.muted} />
          </Pressable>
        ) : null}
        <Switch value={on} onValueChange={(v) => setEnabled([s.id], v)} trackColor={{ true: c.accent }} thumbColor="#ffffff" accessibilityLabel={s.title} />
      </View>
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <View style={styles.stats}>
        <Card style={styles.stat}><Text style={[styles.statNum, { color: c.ink }]}>{kn}</Text><Text style={[styles.statLabel, { color: c.muted }]}>выучено</Text></Card>
        <Card style={styles.stat}><Text style={[styles.statNum, { color: c.ink }]}>{le}</Text><Text style={[styles.statLabel, { color: c.muted }]}>в процессе</Text></Card>
        <Card style={styles.stat}><Text style={[styles.statNum, { color: c.ink }]}>{nw}</Text><Text style={[styles.statLabel, { color: c.muted }]}>новых</Text></Card>
      </View>

      <Button title="＋ Слова из фото или документа" onPress={onImport} style={{ marginTop: 14 }} />
      {learnedCards.length ? (
        <Button title={`Повторить все выученные (${learnedCards.length})`} kind="ghost" style={{ marginTop: 8 }}
          onPress={() => onReview({ cards: learnedCards, label: 'Повторение · все выученные' })} />
      ) : null}

      <View style={styles.actions}>
        <Button title="Включить все" kind="ghost" onPress={() => setEnabled(sets.map((s) => s.id), true)} style={styles.flex} />
        <Button title="Выключить все" kind="ghost" onPress={() => setEnabled(sets.map((s) => s.id), false)} style={styles.flex} />
      </View>

      {custom.length ? (
        <>
          <SectionTitle>Мои наборы</SectionTitle>
          <View style={styles.list}>{custom.map(row)}</View>
        </>
      ) : null}

      {groups.map((g) => {
        const allOn = g.sets.every((s) => !off.has(s.id));
        return (
          <View key={g.topic}>
            <View style={styles.groupHead}>
              <SectionTitle>{g.topic}</SectionTitle>
              <Pressable accessibilityRole="button" onPress={() => setEnabled(g.sets.map((s) => s.id), !allOn)} hitSlop={8}>
                <Text style={{ color: c.accent, fontWeight: '600', fontSize: 13, marginTop: 10 }}>{allOn ? 'Выключить тему' : 'Включить тему'}</Text>
              </Pressable>
            </View>
            <View style={styles.list}>{g.sets.map(row)}</View>
          </View>
        );
      })}

      <Button title="Сбросить прогресс" kind="ghost" onPress={confirmReset} style={{ marginTop: 24 }} />
      <Button title="Показать подсказки заново" kind="ghost" onPress={resetTips} style={{ marginTop: 8 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 32 },
  stats: { flexDirection: 'row', gap: 8 },
  stat: { flex: 1, padding: 12 },
  statNum: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 12 },
  actions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  flex: { flex: 1 },
  groupHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  list: { gap: 8 },
  set: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 14, borderWidth: 1, paddingVertical: 10, paddingHorizontal: 14 },
  setTitle: { fontSize: 16, fontWeight: '600' },
  setSub: { fontSize: 12 },
  icon: { padding: 4 },
});
