import { ask, tell } from '../dialog';
import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { bestStreak, dayKey, learnedOn, LEARNED_AT, plural, step, streak } from '../logic';
import { formatDate, useBilling } from '../billing';
import { askPermission } from '../notify';
import { accountsConfigured } from '../supabase';
import { useStore } from '../store';
import { useColors } from '../theme';
import { Bar, Card, Chip, Header, IconTile, Row, SectionTitle, Segmented, Toggle, type IconName } from '../ui';

const WEB = Platform.OS === 'web'; // browser version: no phone reminders, no store subscription
const GOALS = [10, 15, 25, 40];
const TIMES = ['08:00', '10:00', '13:00', '17:00', '19:00', '21:00'];
const WEEKDAYS = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];

export function ProgressScreen({ onAccount }: { onAccount: () => void }) {
  const { state, allCards, sets, account, sync, setGoal, setReminders, setOnboarded, signOut, deleteAccount, syncNow } = useStore();
  const c = useColors();
  const billing = useBilling();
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
    if (on && !(await askPermission().catch(() => false))) {
      tell('Уведомления выключены', 'Разрешите уведомления для Bonjour в настройках телефона.');
      return;
    }
    setReminders({ ...reminders, on });
  };
  const toggleTime = (t: string) => {
    const has = reminders.times.includes(t);
    const times = has ? reminders.times.filter((x) => x !== t) : [...reminders.times, t].sort();
    if (times.length) setReminders({ ...reminders, times });
  };

  const p = state.profile;
  const setsOn = sets.length - state.disabled.filter((id) => sets.some((x) => x.id === id)).length;
  const syncText =
    sync.kind === 'syncing' ? 'Синхронизация…'
    : sync.kind === 'error' ? 'Не удалось синхронизировать: ' + sync.error
    : sync.kind === 'ok' && sync.at ? 'Синхронизировано в ' + new Date(sync.at).toTimeString().slice(0, 5)
    : 'Синхронизация включена';
  const confirmSignOut = () =>
    ask('Выйти из аккаунта?', 'Прогресс останется на этом телефоне, но перестанет синхронизироваться.', 'Выйти', () => { signOut(); });
  const confirmDelete = () =>
    ask('Удалить аккаунт?', 'Аккаунт и копия прогресса в облаке удалятся навсегда. На этом телефоне прогресс останется.', 'Удалить', async () => { const e = await deleteAccount(); if (e) tell('Не получилось', e); });

  const stat = (icon: IconName, n: number, label: string) => (
    <Card style={styles.stat}>
      <IconTile icon={icon} size={32} />
      <Text style={[styles.statNum, { color: c.ink }]}>{n}</Text>
      <Text style={[styles.statLabel, { color: c.muted }]}>{label}</Text>
    </Card>
  );

  return (
    <ScrollView contentContainerStyle={styles.wrap}>
      <Header title="Прогресс" subtitle={p?.name ? `Привет, ${p.name}!` : 'Ваши результаты'} />

      <Card style={styles.today}>
        <View style={styles.todayTop}>
          <View style={{ flex: 1 }}>
            <Text style={{ color: c.muted, fontSize: 14, fontWeight: '600' }}>Цель на сегодня</Text>
            <Text style={[styles.big, { color: c.ink }]}>
              {today}<Text style={[styles.of, { color: c.muted }]}> из {goal} слов</Text>
            </Text>
          </View>
          <IconTile icon={today >= goal ? 'checkmark' : 'flame'} size={52} tone={today >= goal ? 'solid' : 'accent'} />
        </View>
        <Bar value={today / goal} height={8} />
        <Text style={{ color: c.muted, fontSize: 14 }}>
          {today >= goal ? 'Цель выполнена. Можно повторить выученные слова или выучить ещё.' : 'Осталось ' + plural(goal - today, 'слово', 'слова', 'слов') + '. Не прерывайте серию.'}
        </Text>
      </Card>

      <View style={styles.stats}>
        {stat('flame-outline', s, plural(s, 'день', 'дня', 'дней').replace(/^\d+ /, '') + ' подряд')}
        {stat('trophy-outline', Math.max(bestStreak(days, goal), s), 'рекорд серии')}
        {stat('checkmark-done-outline', total, 'выучено всего')}
      </View>

      <SectionTitle>Последние 14 дней</SectionTitle>
      <Card>
        <View style={styles.chart} accessibilityLabel={'Выучено по дням: ' + chart.map((x) => x.k.slice(5) + ' — ' + x.l).join(', ')}>
          <View style={[styles.goalLine, { bottom: 20 + (goal / max) * 100, borderColor: c.accent }]} />
          {chart.map((x) => (
            <View key={x.k} style={styles.col}>
              <View style={{ height: 100, justifyContent: 'flex-end' }}>
                <View style={{ height: Math.max(3, (x.l / max) * 100), borderRadius: 6, backgroundColor: x.l >= goal ? c.accent : x.l ? c.soft : c.chip }} />
              </View>
              <Text style={[styles.colLabel, { color: x.k === todayKey ? c.accent : c.muted, fontWeight: x.k === todayKey ? '700' : '500' }]}>{x.w}</Text>
            </View>
          ))}
        </View>
        <View style={styles.legend}>
          <View style={[styles.legendDot, { backgroundColor: c.accent }]} />
          <Text style={[styles.note, { color: c.muted }]}>цель выполнена</Text>
          <View style={[styles.legendDash, { borderColor: c.accent }]} />
          <Text style={[styles.note, { color: c.muted }]}>цель</Text>
        </View>
      </Card>

      <SectionTitle>Слов в день</SectionTitle>
      <Segmented options={GOALS.map((g) => ({ value: g, label: String(g) }))} value={GOALS.includes(goal) ? goal : 25} onChange={setGoal} />
      <Text style={[styles.note, { color: c.muted, marginTop: 8, marginHorizontal: 2 }]}>Слово считается выученным после трёх «Знаю» и потом возвращается на повторение.</Text>

      {WEB ? null : (
        <>
      <SectionTitle>Напоминания</SectionTitle>
      <Card style={styles.list}>
        <Row first icon="notifications-outline" title="Напоминать каждый день" sub="Скажет, сколько слов осталось. Если цель выполнена, не придёт."
          right={<Toggle value={reminders.on} onChange={toggleReminders} label="Напоминать каждый день" />} />
        {reminders.on ? (
          <View style={[styles.chips, { borderTopColor: c.line }]}>
            {TIMES.map((t) => <Chip key={t} label={t} on={reminders.times.includes(t)} onPress={() => toggleTime(t)} />)}
          </View>
        ) : null}
      </Card>
        </>
      )}

      <SectionTitle>Мой план</SectionTitle>
      <Card style={styles.list}>
        <Row first icon="flag-outline" title={`${goal} слов в день · ${plural(setsOn, 'набор', 'набора', 'наборов')}`}
          sub={state.focus.length ? 'Сначала темы: ' + state.focus.join(', ') : 'Все темы вперемешку'} />
        <Row icon="refresh-outline" title="Составить план заново" sub="Ответить на вопросы ещё раз" onPress={() => setOnboarded(false)} chevron />
      </Card>

      {WEB ? null : (
        <>
      <SectionTitle>Подписка</SectionTitle>
      <Card style={styles.list}>
        <Row
          first icon="diamond-outline"
          title={billing.access.premium ? (billing.access.trial ? 'Пробный период' : 'Bonjour Premium') : 'Подписка не активна'}
          sub={
            billing.access.premium
              ? billing.access.trial
                ? `Бесплатно до ${formatDate(billing.access.until)}` + (billing.access.willRenew ? ', потом подписка продлится' : ', продления не будет')
                : billing.access.until ? (billing.access.willRenew ? 'Продлится ' : 'Действует до ') + formatDate(billing.access.until) : 'Активна'
              : `${billing.plans[0]?.trialDays || 14} дней бесплатно, потом по подписке`
          }
        />
        {billing.demo ? null : <Row icon="settings-outline" title="Управлять подпиской" onPress={billing.manage} chevron />}
        <Row icon="reload-outline" title="Восстановить покупки"
          onPress={async () => { const r = await billing.restore(); tell(r.ok ? 'Готово' : 'Не найдено', r.ok ? 'Подписка восстановлена.' : r.error || ''); }} chevron />
      </Card>
        </>
      )}

      <SectionTitle>Аккаунт</SectionTitle>
      <Card style={styles.list}>
        {!accountsConfigured ? (
          <Row first icon="cloud-offline-outline" title="Синхронизация не настроена" sub="Прогресс хранится на этом телефоне. Аккаунты заработают после настройки облака." />
        ) : account ? (
          <>
            <Row first icon="person-outline" title={account.email} sub={syncText} />
            <Row icon="sync-outline" title="Синхронизировать сейчас" onPress={syncNow} chevron />
            <Row icon="log-out-outline" title="Выйти" onPress={confirmSignOut} chevron />
            <Row icon="trash-outline" title="Удалить аккаунт" onPress={confirmDelete} danger />
          </>
        ) : (
          <Row first icon="person-add-outline" title="Войти или создать аккаунт" sub="Прогресс будет в облаке и на всех ваших устройствах" onPress={onAccount} chevron />
        )}
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40 },
  today: { gap: 12, marginTop: 8 },
  todayTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  big: { fontSize: 46, fontWeight: '800', letterSpacing: -1 },
  of: { fontSize: 17, fontWeight: '600', letterSpacing: 0 },
  stats: { flexDirection: 'row', gap: 10, marginTop: 10 },
  stat: { flex: 1, padding: 12, gap: 6 },
  statNum: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  statLabel: { fontSize: 12 },
  chart: { flexDirection: 'row', gap: 5, alignItems: 'flex-end', height: 124 },
  col: { flex: 1, alignItems: 'stretch', gap: 6 },
  colLabel: { fontSize: 10, textAlign: 'center' },
  goalLine: { position: 'absolute', left: 0, right: 0, borderTopWidth: 1.5, borderStyle: 'dashed', opacity: 0.6 },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  legendDot: { width: 10, height: 10, borderRadius: 3 },
  legendDash: { width: 16, borderTopWidth: 1.5, borderStyle: 'dashed', marginLeft: 10 },
  note: { fontSize: 12 },
  list: { paddingVertical: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingTop: 12, paddingBottom: 12, borderTopWidth: StyleSheet.hairlineWidth },
});
