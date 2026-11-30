import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TOPICS } from '../data/presets';
import { LEARNED_AT, plural, step, type CardSet, type StudyCard } from '../logic';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { Button, Card, Header, IconTile, Row, SectionTitle, Toggle } from '../ui';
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

  const row = (s: CardSet, i: number) => {
    const on = !off.has(s.id);
    const k = s.cards.filter(learned).length;
    return (
      <Row
        key={s.id}
        first={i === 0}
        title={s.title}
        sub={[s.level, plural(s.cards.length, 'слово', 'слова', 'слов'), 'выучено ' + k].filter(Boolean).join(' · ') + '\n' + s.cards.slice(0, 3).map((x) => x.fr).join(', ')}
        right={
          <View style={styles.rowRight}>
            {s.custom ? (
              <Pressable accessibilityLabel="Удалить набор" onPress={() => confirmDelete(s)} hitSlop={8} style={styles.icon}>
                <Ionicons name="trash-outline" size={20} color={c.muted} />
              </Pressable>
            ) : null}
            {k ? (
              <Pressable accessibilityLabel="Повторить выученные слова набора" hitSlop={8} style={styles.icon}
                onPress={() => onReview({ cards: s.cards.filter(learned).map((x) => ({ ...x, set: s.id })), label: 'Повторение · ' + s.title })}>
                <Ionicons name="refresh" size={20} color={c.accent} />
              </Pressable>
            ) : null}
            <Toggle value={on} onChange={(v) => setEnabled([s.id], v)} label={s.title} />
          </View>
        }
      />
    );
  };

  const onCount = sets.filter((s) => !off.has(s.id)).length;

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Header title="Наборы" subtitle={`Включено ${onCount} из ${sets.length}`} />

      <View style={styles.stats}>
        {([[kn, 'выучено'], [le, 'в процессе'], [nw, 'новых']] as const).map(([n, l], i) => (
          <Card key={l} style={styles.stat}>
            <Text style={[styles.statNum, { color: i === 0 ? c.accent : c.ink }]}>{n}</Text>
            <Text style={[styles.statLabel, { color: c.muted }]}>{l}</Text>
          </Card>
        ))}
      </View>

      <Pressable accessibilityRole="button" onPress={onImport}
        style={({ pressed }) => [styles.importTile, shadow, { backgroundColor: c.surface, borderColor: c.line, opacity: pressed ? 0.75 : 1 }]}>
        <IconTile icon="camera" size={52} tone="solid" />
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}>Слова из фото или документа</Text>
          <Text style={{ color: c.muted, fontSize: 14, marginTop: 2 }}>Страница учебника, список слов, PDF</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.muted} />
      </Pressable>

      {learnedCards.length ? (
        <Button title={`Повторить все выученные (${learnedCards.length})`} kind="ghost" icon="refresh" style={{ marginTop: 10 }}
          onPress={() => onReview({ cards: learnedCards, label: 'Повторение · все выученные' })} />
      ) : null}

      <View style={styles.actions}>
        <Button title="Включить все" kind="text" onPress={() => setEnabled(sets.map((s) => s.id), true)} />
        <Button title="Выключить все" kind="text" onPress={() => setEnabled(sets.map((s) => s.id), false)} />
      </View>

      {custom.length ? (
        <>
          <SectionTitle>Мои наборы</SectionTitle>
          <Card style={styles.list}>{custom.map(row)}</Card>
        </>
      ) : null}

      {groups.map((g) => {
        const allOn = g.sets.every((s) => !off.has(s.id));
        return (
          <View key={g.topic}>
            <SectionTitle action={{ label: allOn ? 'Выключить тему' : 'Включить тему', onPress: () => setEnabled(g.sets.map((s) => s.id), !allOn) }}>
              {g.topic}
            </SectionTitle>
            <Card style={styles.list}>{g.sets.map(row)}</Card>
          </View>
        );
      })}

      <SectionTitle>Настройки</SectionTitle>
      <Card style={styles.list}>
        <Row first icon="bulb-outline" title="Показать подсказки заново" onPress={resetTips} chevron />
        <Row icon="refresh-circle-outline" title="Сбросить прогресс" sub="История дней и серия сохранятся" onPress={confirmReset} danger />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 8 },
  stat: { flex: 1, padding: 12 },
  statNum: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  statLabel: { fontSize: 12 },
  importTile: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 16, marginTop: 12 },
  actions: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  list: { paddingVertical: 2 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  icon: { padding: 4 },
});
