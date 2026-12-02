import Ionicons from '@expo/vector-icons/Ionicons';
import { ask } from '../dialog';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { examGrade, LEARNED_AT, step, type CardSet, type StudyCard } from '../logic';
import { useState } from 'react';
import { HARD_SET, useStore } from '../store';
import { shadow, useColors } from '../theme';
import { BackLink, Card, Header, IconTile, Row, SectionTitle, Toggle } from '../ui';
import type { Review } from './Study';
import { Exam } from './Exam';
import { SetEditor } from './SetEditor';
import { ListenBar, ListenButton, useListen } from '../listen';

export function SetsScreen({ onImport, onReview }: { onImport: () => void; onReview: (r: Review) => void }) {
  const { state, sets, allCards, setEnabled, setHard, setHardOn, resetProgress, resetTips } = useStore();
  const c = useColors();
  const [editing, setEditing] = useState<string | null>(null);
  const [hardOpen, setHardOpen] = useState(false);
  const [exam, setExam] = useState<string | null>(null);
  const listen = useListen();
  // Play/stop toggle: reads the words aloud, French then Russian.
  const play = (id: string, title: string, cards: { fr: string; ru: string }[]) =>
    listen.now?.id === id ? listen.stop() : listen.start(id, title, cards as StudyCard[]);
  const playing = (id: string) => listen.now?.id === id;
  const bar = <ListenBar now={listen.now} onStop={listen.stop} />;
  const off = new Set(state.disabled);
  const learned = (x: { fr: string; ru: string }) => step(state.progress, x) >= LEARNED_AT;

  const learnedCards: StudyCard[] = allCards.filter(learned);

  // Only the student's own sets, made from their photos and files, plus the hard words.
  const own = sets.filter((s) => s.custom);
  const hardSet = sets.find((s) => s.id === HARD_SET);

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
    return <SetEditor id={editing} onClose={() => setEditing(null)} listen={{ bar, play, playing }} back="Наборы" onExam={() => { listen.stop(); setExam(editing); }} />;
  }

  // "Трудные слова": the words moved there from the cards; each can go back to its own set.
  if (hardOpen) {
    const words = hardSet?.cards ?? [];
    return (
      <ScrollView contentContainerStyle={styles.wrap}>
        <BackLink label="Наборы" onPress={() => setHardOpen(false)} />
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
          <Text style={{ color: c.onAccent, fontSize: 17, fontWeight: '700' }}>Загрузить слова</Text>
          <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, marginTop: 2 }}>Из фото или файла</Text>
        </View>
        <Ionicons name="chevron-forward" size={20} color={c.onAccent} />
      </Pressable>

      {own.length ? (
        <>
          <SectionTitle>Мои наборы</SectionTitle>
          <Card style={styles.list}>
            {own.map(row)}
            {hardSet?.cards.length ? row(hardSet, own.length) : null}
          </Card>
        </>
      ) : (
        <Card style={styles.empty}>
          <IconTile icon="images-outline" size={56} tone="accent" />
          <Text style={[styles.emptyTitle, { color: c.ink }]}>Пока нет наборов</Text>
          <Text style={[styles.emptyText, { color: c.muted }]}>Сфотографируйте страницу учебника или загрузите документ. Из ваших слов получится набор для карточек.</Text>
        </Card>
      )}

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
  list: { paddingVertical: 2 },
  empty: { alignItems: 'center', gap: 10, padding: 24, marginTop: 14 },
  emptyTitle: { fontSize: 18, fontWeight: '800' },
  emptyText: { fontSize: 15, lineHeight: 21, textAlign: 'center' },
  rowRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  grade: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
});
