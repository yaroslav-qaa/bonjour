import Ionicons from '@expo/vector-icons/Ionicons';
import { ask } from '../dialog';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { TOPICS } from '../data/presets';
import { examGrade, LEARNED_AT, step, type CardSet, type StudyCard } from '../logic';
import { useState } from 'react';
import { HARD_SET, useStore } from '../store';
import { shadow, useColors } from '../theme';
import { BackLink, Bar, Card, Header, IconTile, Row, SectionTitle, Toggle, type IconName } from '../ui';
import type { Review } from './Study';
import { Exam } from './Exam';
import { SetEditor } from './SetEditor';
import { ListenBar, ListenButton, useListen } from '../listen';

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
  const { state, sets, allCards, setEnabled, setHard, setHardOn, resetProgress, resetTips } = useStore();
  const c = useColors();
  const [open, setOpen] = useState<string | null>(null);
  const [editing, setEditing] = useState<string | null>(null);
  const [hardOpen, setHardOpen] = useState(false);
  const [exam, setExam] = useState<string | null>(null);
  const listen = useListen();
  // Play/stop toggle: reads the words aloud, French then Russian.
  const play = (id: string, title: string, cards: { fr: string; ru: string }[]) =>
    listen.now?.id === id ? listen.stop() : listen.start(id, title, cards as StudyCard[]);
  const playing = (id: string) => listen.now?.id === id;
  const bar = <ListenBar now={listen.now} onStop={listen.stop} />;
  // A folder plays the words of its switched-on sets (or all of them when every set is off).
  const folderCards = (g: { sets: CardSet[] }) => {
    const on = g.sets.filter(isOn);
    return (on.length ? on : g.sets).flatMap((s) => s.cards);
  };
  const off = new Set(state.disabled);
  const isOn = (s: CardSet) => (s.id === HARD_SET ? state.hardOn : !off.has(s.id));
  const learned = (x: { fr: string; ru: string }) => step(state.progress, x) >= LEARNED_AT;

  const learnedCards: StudyCard[] = allCards.filter(learned);

  const custom = sets.filter((s) => s.custom || s.id === HARD_SET);
  const groups = [
    ...(custom.length ? [{ topic: MINE, sets: custom }] : []),
    ...TOPICS.map((t) => ({ topic: t, sets: sets.filter((s) => !s.custom && s.topic === t) })).filter((g) => g.sets.length),
  ];

  const confirmReset = () =>
    ask('Сбросить прогресс?', 'Все слова снова станут новыми. История дней и серия сохранятся.', 'Сбросить', resetProgress);

  const row = (s: CardSet, i: number) => {
    const hard = s.id === HARD_SET;
    const on = hard ? state.hardOn : !off.has(s.id);
    const k = s.cards.filter(learned).length;
    const ex = s.custom ? state.exams[s.id] : undefined;
    const grade = ex ? examGrade(ex.right, ex.total) : 0;
    return (
      <Row
        key={s.id}
        first={i === 0}
        title={s.title}
        sub={[s.level, `${k} / ${s.cards.length}`].filter(Boolean).join(' · ')}
        onPress={() => (hard ? setHardOpen(true) : setEditing(s.id))}
        right={
          <View style={styles.rowRight}>
            {ex ? (
              <View style={[styles.grade, { backgroundColor: grade >= 4 ? c.okBg : grade === 3 ? c.chip : c.dangerBg }]}
                accessibilityLabel={`Оценка за экзамен ${grade}, ${ex.right} из ${ex.total}`}>
                <Ionicons name="school-outline" size={13} color={grade >= 4 ? c.ok : grade === 3 ? c.ink : c.danger} />
                <Text style={{ color: grade >= 4 ? c.ok : grade === 3 ? c.ink : c.danger, fontWeight: '800', fontSize: 14 }}>{grade}</Text>
              </View>
            ) : null}
            {k ? (
              <Pressable accessibilityLabel="Повторить выученные слова набора" hitSlop={8} style={styles.icon}
                onPress={() => onReview({ cards: s.cards.filter(learned).map((x) => ({ ...x, set: s.id })), label: s.title })}>
                <Ionicons name="refresh" size={20} color={c.accent} />
              </Pressable>
            ) : null}
            <Toggle value={on} onChange={(v) => (hard ? setHardOn(v) : setEnabled([s.id], v))} label={s.title} />
          </View>
        }
      />
    );
  };

  if (exam) {
    const own = state.custom.find((x) => x.id === exam);
    if (own) return <Exam setId={own.id} title={own.title} cards={own.cards} onClose={() => setExam(null)} />;
  }
  if (editing) {
    return <SetEditor id={editing} onClose={() => setEditing(null)} listen={{ bar, play, playing }} back={open ?? 'Наборы'} onExam={() => { listen.stop(); setExam(editing); }} />;
  }

  // "Трудные слова": the words moved there from the cards; each can go back to its own set.
  const hardSet = sets.find((s) => s.id === HARD_SET);
  if (hardOpen) {
    const words = hardSet?.cards ?? [];
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <BackLink label="Мои наборы" onPress={() => setHardOpen(false)} />
        <Header title="Трудные слова" subtitle={String(words.length)}
          right={<View style={styles.rowRight}>
            {words.length ? <ListenButton playing={playing('set:' + HARD_SET)} title="Трудные слова" onPress={() => play('set:' + HARD_SET, 'Трудные слова', words)} /> : null}
            <Toggle value={state.hardOn} onChange={setHardOn} label="Учить трудные слова" />
          </View>} />
        {bar}
        <Text style={{ color: c.muted, fontSize: 15, marginTop: 6 }}>{state.hardOn ? 'Учатся вместе с остальными' : 'Пока не учатся'}</Text>
        <Card style={[styles.list, { marginTop: 14 }]}>
          {words.length ? words.map((w, i) => (
            <Row key={w.fr + '|' + w.ru} first={i === 0} title={w.fr} sub={w.ru}
              right={
                <Pressable accessibilityLabel={'Вернуть ' + w.fr} onPress={() => setHard(w, false)} hitSlop={8} style={[styles.back, { backgroundColor: c.soft }]}>
                  <Ionicons name="arrow-undo-outline" size={16} color={c.accent} />
                  <Text style={{ color: c.accent, fontWeight: '700', fontSize: 14 }}>Вернуть</Text>
                </Pressable>
              } />
          )) : <Text style={{ color: c.muted, padding: 16, textAlign: 'center' }}>Пусто. Потяните карточку вверх и задержите, чтобы отложить слово.</Text>}
        </Card>
      </ScrollView>
    );
  }

  // One topic: its sets with switches.
  const group = groups.find((g) => g.topic === open);
  if (group) {
    const onCount = group.sets.filter(isOn).length;
    const allOn = onCount === group.sets.length;
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <BackLink label="Наборы" onPress={() => setOpen(null)} />
        <Header
          title={group.topic}
          subtitle={`${onCount} / ${group.sets.length}`}
          right={<View style={styles.rowRight}>
            <Toggle value={allOn} onChange={(v) => { setEnabled(group.sets.map((s) => s.id), v); if (group.sets.some((s) => s.id === HARD_SET)) setHardOn(v); }} label={'Вся тема ' + group.topic} />
          </View>}
        />
        {bar}
        <Card style={[styles.list, { marginTop: 10 }]}>{group.sets.map(row)}</Card>
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Header title="Наборы" />
      {bar}

      <Pressable accessibilityRole="button" onPress={onImport}
        style={({ pressed }) => [styles.importTile, shadow, { backgroundColor: c.accent, opacity: pressed ? 0.85 : 1 }]}>
        <View style={[styles.importIcon, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
          <Ionicons name="camera" size={26} color={c.onAccent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: c.onAccent, fontSize: 17, fontWeight: '700' }}>Из фото или файла</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.onAccent} />
      </Pressable>

      <View style={styles.grid}>
        {groups.map((g) => {
          const onSets = g.sets.filter(isOn);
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
                <View style={styles.tileRight}>
                  <Text style={[styles.badge, { color: isOff ? c.muted : c.accent, backgroundColor: isOff ? c.chip : c.soft }]}>
                    {isOff ? 'выкл.' : `${onSets.length}/${g.sets.length}`}
                  </Text>
                  {words ? <ListenButton playing={playing('topic:' + g.topic)} title={g.topic} onPress={() => play('topic:' + g.topic, g.topic, folderCards(g))} /> : null}
                </View>
              </View>
              <Text style={[styles.tileTitle, { color: isOff ? c.muted : c.ink }]} numberOfLines={1}>{g.topic}</Text>
              <Bar value={words ? done / words : 0} height={4} />
            </Pressable>
          );
        })}
      </View>

      <View style={styles.bulk}>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setEnabled(sets.map((s) => s.id), true)}>
          <Text style={[styles.bulkText, { color: c.accent }]}>Включить все</Text>
        </Pressable>
        <Pressable accessibilityRole="button" hitSlop={8} onPress={() => setEnabled(sets.map((s) => s.id), false)}>
          <Text style={[styles.bulkText, { color: c.muted }]}>Выключить все</Text>
        </Pressable>
      </View>

      <SectionTitle>Ещё</SectionTitle>
      <Card style={styles.list}>
        {learnedCards.length ? (
          <Row first icon="refresh" title={`Повторить выученные · ${learnedCards.length}`}
            onPress={() => onReview({ cards: learnedCards, label: 'Повторение' })} chevron />
        ) : null}
        <Row first={!learnedCards.length} icon="bulb-outline" title="Подсказки" onPress={resetTips} chevron />
        <Row icon="refresh-circle-outline" title="Сбросить прогресс" onPress={confirmReset} danger />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 32 },
  importTile: { flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 20, padding: 16, marginTop: 10 },
  importIcon: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  tile: { flexBasis: '46%', flexGrow: 1, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 14, gap: 6 },
  tileTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 },
  tileRight: { alignItems: 'flex-end', gap: 8 },
  tileTitle: { fontSize: 16, fontWeight: '700' },
  badge: { fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, overflow: 'hidden' },
  bulk: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 14, marginHorizontal: 4 },
  bulkText: { fontSize: 15, fontWeight: '600' },
  list: { paddingVertical: 2 },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  icon: { padding: 4 },
  grade: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
});
