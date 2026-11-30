import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { bestStreak, dayKey, learnedOn, LEARNED_AT, plural, step, streak } from '../logic';
import { askPermission } from '../notify';
import { useStore } from '../store';
import { useColors } from '../theme';
import { Bar, Card, Chip, SectionTitle } from '../ui';

const GOALS = [10, 15, 25, 40];
const TIMES = ['08:00', '10:00', '13:00', '17:00', '19:00', '21:00'];
const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export function ProgressScreen() {
  const { state, allCards, setGoal, setReminders } = useStore();
  const c = useColors();
  const { goal, days, reminders } = state;
  const now = new Date();
  const today = learnedOn(days, dayKey(now));
  const s = streak(days, goal, now);
  const total = allCards.filter((x) => step(state.progress, x) >= LEARNED_AT).length;

  const chart: { k: string; l: number; w: string }[] = [];
  for (let i = 13; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
    const k = dayKey(d);
    chart.push({ k, l: learnedOn(days, k), w: WEEKDAYS[d.getDay()] });
  }
  const max = Math.max(goal, ...chart.map((x) => x.l));
  const todayKey = dayKey(now);

  const toggleReminders = async (on: boolean) => {
    if (on && !(await askPermission())) {
      Alert.alert('Уведомления выключены', 'Разрешите уведомления для Bonjour в настройках телефона.');
      return;
    }
    setReminders({ ...reminders, on });
  };
  const toggleTime = (t: string) => {
    const has = reminders.times.includes(t);
    const times = has ? reminders.times.filter((x) => x !== t) : [...reminders.times, t].sort();
    if (times.length) setReminders({ ...reminders, times });
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Card style={styles.today}>
        <Text style={[styles.big, { color: today >= goal ? c.accent : c.ink }]}>{today}<Text style={[styles.of, { color: c.muted }]}> из {goal}</Text></Text>
        <Text style={[styles.todayTitle, { color: c.ink }]}>Цель на сегодня</Text>
        <Bar value={today / goal} />
        <Text style={{ color: c.muted, fontSize: 14 }}>
          {today >= goal ? 'Цель выполнена! Можно повторить выученные слова или выучить ещё.' : 'Осталось ' + plural(goal - today, 'слово', 'слова', 'слов') + '. Не прерывайте серию!'}
        </Text>
      </Card>

      <View style={styles.stats}>
        <Card style={styles.stat}><Text style={[styles.statNum, { color: c.ink }]}>{s}</Text><Text style={[styles.statLabel, { color: c.muted }]}>🔥 дней подряд</Text></Card>
        <Card style={styles.stat}><Text style={[styles.statNum, { color: c.ink }]}>{Math.max(bestStreak(days, goal), s)}</Text><Text style={[styles.statLabel, { color: c.muted }]}>рекорд серии</Text></Card>
        <Card style={styles.stat}><Text style={[styles.statNum, { color: c.ink }]}>{total}</Text><Text style={[styles.statLabel, { color: c.muted }]}>выучено всего</Text></Card>
      </View>

      <SectionTitle>Последние 14 дней</SectionTitle>
      <Card>
        <View style={styles.chart} accessibilityLabel={'Выучено по дням: ' + chart.map((x) => x.k.slice(5) + ' — ' + x.l).join(', ')}>
          <View style={[styles.goalLine, { bottom: 18 + (goal / max) * 100, borderColor: c.muted }]} />
          {chart.map((x) => (
            <View key={x.k} style={styles.col}>
              <View style={{ height: 100, justifyContent: 'flex-end' }}>
                <View style={{ height: Math.max(2, (x.l / max) * 100), borderRadius: 4, backgroundColor: x.l >= goal ? c.accent : c.line }} />
              </View>
              <Text style={[styles.colLabel, { color: x.k === todayKey ? c.ink : c.muted, fontWeight: x.k === todayKey ? '700' : '400' }]}>{x.w}</Text>
            </View>
          ))}
        </View>
      </Card>
      <Text style={[styles.note, { color: c.muted }]}>Пунктир — цель. Слово считается выученным после трёх «Знаю» и потом возвращается на повторение.</Text>

      <SectionTitle>Слов в день</SectionTitle>
      <View style={styles.chips}>
        {GOALS.map((g) => <Chip key={g} label={String(g)} on={goal === g} onPress={() => setGoal(g)} />)}
      </View>

      <SectionTitle>Напоминания</SectionTitle>
      <Card style={{ gap: 12 }}>
        <View style={styles.row}>
          <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600', flex: 1 }}>Напоминать каждый день</Text>
          <Switch value={reminders.on} onValueChange={toggleReminders} trackColor={{ true: c.accent }} thumbColor="#ffffff" />
        </View>
        <Text style={{ color: c.muted, fontSize: 14 }}>
          Напоминание скажет, сколько слов осталось до цели. Если цель уже выполнена, в этот день оно не придёт.
        </Text>
        {reminders.on ? (
          <View style={styles.chips}>
            {TIMES.map((t) => <Chip key={t} label={t} on={reminders.times.includes(t)} onPress={() => toggleTime(t)} />)}
          </View>
        ) : null}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 32 },
  today: { gap: 8 },
  big: { fontSize: 44, fontWeight: '700' },
  of: { fontSize: 18, fontWeight: '500' },
  todayTitle: { fontSize: 17, fontWeight: '700' },
  stats: { flexDirection: 'row', gap: 8, marginTop: 10 },
  stat: { flex: 1, padding: 12 },
  statNum: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 12 },
  chart: { flexDirection: 'row', gap: 4, alignItems: 'flex-end', height: 122 },
  col: { flex: 1, alignItems: 'stretch', gap: 4 },
  colLabel: { fontSize: 10, textAlign: 'center' },
  goalLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1.5, borderStyle: 'dashed' },
  note: { fontSize: 12, marginTop: 6, marginHorizontal: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
});
