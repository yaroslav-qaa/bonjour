import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TOPICS } from '../data/presets';
import { LEARNED_AT, plural, step, type CardSet, type StudyCard } from '../logic';
import { useState } from 'react';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { BackLink, Bar, Card, Header, IconTile, Row, SectionTitle, Toggle, type IconName } from '../ui';
import type { Review } from './Study';

const MINE = 'Мои наборы';
const TOPIC_ICONS: Record<string, IconName> = {
  [MINE]: 'folder-open-outline',
  'Основы': 'chatbubble-ellipses-outline',
  'Грамматика': 'text-outline',
  'Время': 'time-outline',
  'Люди': 'people-outline',
  'Еда': 'restaurant-outline',
  'Город': 'business-outline',
  'Дом': 'home-outline',
  'Покупки': 'cart-outline',
  'Здоровье': 'medkit-outline',
  'Работа': 'briefcase-outline',
  'Досуг': 'musical-notes-outline',
  'Описание': 'color-palette-outline',
  'Природа': 'leaf-outline',
  'Глаголы': 'flash-outline',
};

export function SetsScreen({ onImport, onReview }: { onImport: () => void; onReview: (r: Review) => void }) {
  const { state, sets, allCards, setEnabled, deleteSet, resetProgress, resetTips } = useStore();
  const c = useColors();
  const [open, setOpen] = useState<string | null>(null);
  const off = new Set(state.disabled);
  const learned = (x: { fr: string; ru: string }) => step(state.progress, x) >= LEARNED_AT;

  let kn = 0, le = 0, nw = 0;
  for (const x of allCards) {
    const b = step(state.progress, x);
    if (b >= LEARNED_AT) kn++; else if (b >= 0) le++; else nw++;
  }
  const learnedCards: StudyCard[] = allCards.filter(learned);

  const custom = sets.filter((s) => s.custom);
  const groups = [
    ...(custom.length ? [{ topic: MINE, sets: custom }] : []),
    ...TOPICS.map((t) => ({ topic: t, sets: sets.filter((s) => !s.custom && s.topic === t) })).filter((g) => g.sets.length),
  ];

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

  // One topic: its sets with switches.
  const group = groups.find((g) => g.topic === open);
  if (group) {
    const onCount = group.sets.filter((s) => !off.has(s.id)).length;
    const allOn = onCount === group.sets.length;
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <BackLink label="Наборы" onPress={() => setOpen(null)} />
        <Header
          title={group.topic}
          subtitle={`Включено ${onCount} из ${group.sets.length}`}
          right={<Toggle value={allOn} onChange={(v) => setEnabled(group.sets.map((s) => s.id), v)} label={'Вся тема ' + group.topic} />}
        />
        <Card style={[styles.list, { marginTop: 10 }]}>{group.sets.map(row)}</Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Header title="Наборы" subtitle={`Выучено ${kn} · учу ${le} · новых ${nw}`} />

      <Pressable accessibilityRole="button" onPress={onImport}
        style={({ pressed }) => [styles.importTile, shadow, { backgroundColor: c.accent, opacity: pressed ? 0.85 : 1 }]}>
        <View style={[styles.importIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Ionicons name="camera" size={26} color={c.onAccent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.onAccent, fontSize: 17, fontWeight: '700' }}>Слова из фото или документа</Text>
          <Text style={{ color: c.onAccent, opacity: 0.85, fontSize: 14, marginTop: 2 }}>Страница учебника, список слов, PDF</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.onAccent} />
      </Pressable>

      <SectionTitle>Темы</SectionTitle>
      <View style={styles.grid}>
        {groups.map((g) => {
          const onSets = g.sets.filter((s) => !off.has(s.id));
          const words = g.sets.reduce((n, s) => n + s.cards.length, 0);
          const done = g.sets.reduce((n, s) => n + s.cards.filter(learned).length, 0);
          const isOff = onSets.length === 0;
          return (
            <Pressable
              key={g.topic} accessibilityRole="button" accessibilityLabel={`${g.topic}, включено ${onSets.length} из ${g.sets.length}`}
              onPress={() => setOpen(g.topic)}
              style={({ pressed }) => [styles.tile, shadow, { backgroundColor: c.surface, borderColor: c.line, opacity: pressed ? 0.75 : 1 }]}
            >
              <View style={styles.tileTop}>
                <IconTile icon={TOPIC_ICONS[g.topic] ?? 'albums-outline'} size={40} tone={isOff ? 'neutral' : 'accent'} />
                <Text style={[styles.badge, { color: isOff ? c.muted : c.accent, backgroundColor: isOff ? c.chip : c.soft }]}>
                  {isOff ? 'выкл.' : `${onSets.length}/${g.sets.length}`}
                </Text>
              </View>
              <Text style={[styles.tileTitle, { color: isOff ? c.muted : c.ink }]} numberOfLines={1}>{g.topic}</Text>
              <Text style={{ color: c.muted, fontSize: 12 }} numberOfLines={1}>
                {plural(g.sets.length, 'набор', 'набора', 'наборов')} · {plural(words, 'слово', 'слова', 'слов')}
              </Text>
              <Bar value={words ? done / words : 0} height={4} />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.bulk}>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setEnabled(sets.map((s) => s.id), true)}>
          <Text style={[styles.bulkText, { color: c.accent }]}>Включить все темы</Text>
        </Pressable>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setEnabled(sets.map((s) => s.id), false)}>
          <Text style={[styles.bulkText, { color: c.muted }]}>Выключить все</Text>
        </Pressable>
      </View>

      <SectionTitle>Ещё</SectionTitle>
      <Card style={styles.list}>
        {learnedCards.length ? (
          <Row first icon="refresh" title="Повторить все выученные" sub={plural(learnedCards.length, 'слово', 'слова', 'слов')}
            onPress={() => onReview({ cards: learnedCards, label: 'Повторение · все выученные' })} chevron />
        ) : null}
        <Row first={!learnedCards.length} icon="bulb-outline" title="Показать подсказки заново" onPress={resetTips} chevron />
        <Row icon="refresh-circle-outline" title="Сбросить прогресс" sub="История дней и серия сохранятся" onPress={confirmReset} danger />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 32 },
  importTile: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 20, padding: 16, marginTop: 10 },
  importIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tile: { flexBasis: '46%', flexGrow: 1, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 6 },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  tileTitle: { fontSize: 16, fontWeight: '700' },
  badge: { fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  bulk: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, marginHorizontal: 4 },
  bulkText: { fontSize: 15, fontWeight: '600' },
  list: { paddingVertical: 2 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  icon: { padding: 4 },
});
