import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { buildPlan, plural, type Level, type Profile, type Reason } from '../logic';
import { askPermission } from '../notify';
import { useStore } from '../store';
import { accountsConfigured } from '../supabase';
import { useColors } from '../theme';
import { Button, Card } from '../ui';
import { AccountForm } from './Account';

type Step = 'hello' | 'name' | 'level' | 'reason' | 'time' | 'remind' | 'plan' | 'account' | 'signin';
type Option<T> = { value: T; emoji: string; title: string; sub?: string };

const LEVELS: Option<Level>[] = [
  { value: 'zero', emoji: '🌱', title: 'С нуля', sub: 'Знаю пару слов вроде bonjour и merci' },
  { value: 'a1', emoji: '🌿', title: 'Немного знаю', sub: 'Могу представиться и заказать кофе (A1)' },
  { value: 'a2', emoji: '🌳', title: 'Могу объясниться', sub: 'Понимаю простые разговоры и тексты (A2)' },
];
const REASONS: Option<Reason>[] = [
  { value: 'travel', emoji: '✈️', title: 'Путешествия', sub: 'Кафе, город, покупки, дорога' },
  { value: 'move', emoji: '🏡', title: 'Переезд', sub: 'Дом, врач, магазины, соседи' },
  { value: 'work', emoji: '💼', title: 'Работа', sub: 'Коллеги, встречи, время' },
  { value: 'study', emoji: '🎓', title: 'Учёба или экзамен', sub: 'Грамматика и глаголы' },
  { value: 'fun', emoji: '🎨', title: 'Для себя', sub: 'Фильмы, книги, хобби' },
];
const MINUTES: Option<number>[] = [
  { value: 5, emoji: '☕️', title: '5 минут', sub: '10 новых слов в день' },
  { value: 10, emoji: '🚶', title: '10 минут', sub: '15 новых слов в день' },
  { value: 20, emoji: '🏃', title: '20 минут', sub: '25 новых слов в день' },
  { value: 30, emoji: '🚀', title: '30 минут', sub: '40 новых слов в день' },
];
const TIMES = [
  { value: '08:00', emoji: '🌅', title: 'Утром', sub: '08:00' },
  { value: '13:00', emoji: '☀️', title: 'Днём', sub: '13:00' },
  { value: '19:00', emoji: '🌙', title: 'Вечером', sub: '19:00' },
];

/** First launch: a few questions, a personal plan built from the answers, then an account. */
export function WelcomeScreen() {
  const { state, sets, account, applyPlan, setOnboarded } = useStore();
  const c = useColors();
  const insets = useSafeAreaInsets();
  const old = state.profile;
  const [step, setStep] = useState<Step>('hello');
  const [name, setName] = useState(old?.name ?? '');
  const [level, setLevel] = useState<Level | null>(old?.level ?? null);
  const [reason, setReason] = useState<Reason | null>(old?.reason ?? null);
  const [minutes, setMinutes] = useState<number | null>(old?.minutes ?? null);
  const [times, setTimes] = useState<string[]>(state.reminders.on ? state.reminders.times : ['19:00']);
  const [notifyOff, setNotifyOff] = useState(false);

  const profile: Profile | null = level && reason && minutes ? { name: name.trim(), level, reason, minutes } : null;
  const plan = useMemo(() => (profile ? buildPlan(profile, sets) : null), [profile?.level, profile?.reason, profile?.minutes, sets]); // eslint-disable-line react-hooks/exhaustive-deps

  const flow: Step[] = ['hello', 'name', 'level', 'reason', 'time', 'remind', 'plan', ...(accountsConfigured && !account ? (['account'] as Step[]) : [])];
  const at = flow.indexOf(step);
  const next = () => setStep(flow[at + 1]);
  const back = () => setStep(step === 'signin' ? 'hello' : flow[Math.max(0, at - 1)]);

  const finishRemind = async () => {
    if (times.length && !(await askPermission().catch(() => false))) setNotifyOff(true);
    next();
  };
  const savePlan = () => {
    if (!profile || !plan) return;
    applyPlan(profile, plan, { on: times.length > 0 && !notifyOff, times: times.length ? times : ['19:00'] });
  };
  const acceptPlan = () => {
    if (flow.includes('account')) next();
    else savePlan();
  };

  const choose = <T,>(options: Option<T>[], value: T | null, set: (v: T) => void) => (
    <View style={styles.options}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)} accessibilityRole="radio" accessibilityState={{ selected: on }}
            onPress={() => { set(o.value); setTimeout(next, 180); }}
            style={[styles.option, { backgroundColor: c.surface, borderColor: on ? c.accent : c.line }]}
          >
            <Text style={styles.emoji}>{o.emoji}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.optTitle, { color: c.ink }]}>{o.title}</Text>
              {o.sub ? <Text style={{ color: c.muted, fontSize: 14 }}>{o.sub}</Text> : null}
            </View>
            {on ? <Ionicons name="checkmark-circle" size={22} color={c.accent} /> : null}
          </Pressable>
        );
      })}
    </View>
  );

  let body: ReactNode = null;
  if (step === 'hello') {
    body = (
      <View style={styles.hello}>
        <Text style={styles.flag}>🇫🇷</Text>
        <Text style={[styles.h1, { color: c.ink, textAlign: 'center' }]}>Bonjour!</Text>
        <Text style={[styles.lead, { color: c.muted, textAlign: 'center' }]}>
          Ответьте на несколько вопросов, и я составлю план: какие темы учить и сколько слов в день.
        </Text>
        <Button title="Составить мой план" onPress={next} style={{ alignSelf: 'stretch', marginTop: 12 }} />
        {accountsConfigured && !account ? <Button title="У меня уже есть аккаунт" kind="ghost" onPress={() => setStep('signin')} style={{ alignSelf: 'stretch' }} /> : null}
      </View>
    );
  } else if (step === 'signin') {
    body = (
      <>
        <Text style={[styles.h1, { color: c.ink }]}>Вход</Text>
        <Text style={[styles.lead, { color: c.muted }]}>Ваш прогресс и план загрузятся с другого устройства.</Text>
        <AccountForm start="signin" onDone={() => setOnboarded(true)} />
      </>
    );
  } else if (step === 'name') {
    body = (
      <>
        <Text style={[styles.h1, { color: c.ink }]}>Как вас зовут?</Text>
        <Text style={[styles.lead, { color: c.muted }]}>Чтобы приложение обращалось к вам по имени. Можно пропустить.</Text>
        <TextInput
          value={name} onChangeText={setName} placeholder="Имя" placeholderTextColor={c.muted} autoFocus={Platform.OS !== 'web'}
          style={[styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: c.line }]} accessibilityLabel="Имя"
          autoComplete="given-name" textContentType="givenName" returnKeyType="next" onSubmitEditing={next} maxLength={40}
        />
        <Button title={name.trim() ? 'Дальше' : 'Пропустить'} onPress={next} />
      </>
    );
  } else if (step === 'level') {
    body = (
      <>
        <Text style={[styles.h1, { color: c.ink }]}>{name.trim() ? `${name.trim()}, сколько` : 'Сколько'} французского вы уже знаете?</Text>
        {choose(LEVELS, level, setLevel)}
      </>
    );
  } else if (step === 'reason') {
    body = (
      <>
        <Text style={[styles.h1, { color: c.ink }]}>Зачем вам французский?</Text>
        <Text style={[styles.lead, { color: c.muted }]}>Слова на эти темы будут приходить первыми.</Text>
        {choose(REASONS, reason, setReason)}
      </>
    );
  } else if (step === 'time') {
    body = (
      <>
        <Text style={[styles.h1, { color: c.ink }]}>Сколько времени в день готовы уделять?</Text>
        <Text style={[styles.lead, { color: c.muted }]}>Лучше немного каждый день, чем много раз в неделю.</Text>
        {choose(MINUTES, minutes, setMinutes)}
      </>
    );
  } else if (step === 'remind') {
    body = (
      <>
        <Text style={[styles.h1, { color: c.ink }]}>Когда напоминать?</Text>
        <Text style={[styles.lead, { color: c.muted }]}>Напоминание скажет, сколько слов осталось до цели. Если цель выполнена, оно не придёт.</Text>
        <View style={styles.options}>
          {TIMES.map((t) => {
            const on = times.includes(t.value);
            return (
              <Pressable
                key={t.value} accessibilityRole="checkbox" accessibilityState={{ checked: on }}
                onPress={() => setTimes(on ? times.filter((x) => x !== t.value) : [...times, t.value].sort())}
                style={[styles.option, { backgroundColor: c.surface, borderColor: on ? c.accent : c.line }]}
              >
                <Text style={styles.emoji}>{t.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.optTitle, { color: c.ink }]}>{t.title}</Text>
                  <Text style={{ color: c.muted, fontSize: 14 }}>{t.sub}</Text>
                </View>
                <Ionicons name={on ? 'checkbox' : 'square-outline'} size={22} color={on ? c.accent : c.muted} />
              </Pressable>
            );
          })}
        </View>
        <Button title={times.length ? 'Дальше' : 'Без напоминаний'} onPress={finishRemind} />
      </>
    );
  } else if (step === 'plan' && profile && plan) {
    const focus = plan.focus.join(', ');
    const setsOn = sets.length - plan.disabled.length;
    const remind = times.length && !notifyOff ? times.join(' и ') : null;
    body = (
      <>
        <Text style={[styles.h1, { color: c.ink }]}>{profile.name ? `${profile.name}, ваш план` : 'Ваш план'}</Text>
        <Text style={[styles.lead, { color: c.muted }]}>{REASONS.find((r) => r.value === profile.reason)!.title} · {LEVELS.find((l) => l.value === profile.level)!.title}</Text>
        <Card style={{ gap: 14 }}>
          <PlanRow icon="flag-outline" title={`${plan.goal} новых слов в день`} sub={`Около ${profile.minutes} минут`} />
          <PlanRow icon="star-outline" title="Сначала темы" sub={focus} />
          <PlanRow icon="albums-outline" title={`${plural(setsOn, 'набор включён', 'набора включено', 'наборов включено')}`}
            sub={profile.level === 'a2' ? 'Все уровни' : profile.level === 'a1' ? 'Уровень A1 и A2 по вашим темам' : 'Уровень A1, для начинающих'} />
          <PlanRow icon="calendar-outline" title={`${plural(plan.words, 'слово', 'слова', 'слов')} примерно за ${plural(plan.days, 'день', 'дня', 'дней')}`}
            sub="Плюс повторения: слово вернётся через 2, 6, 14 и 30 дней" />
          <PlanRow icon="notifications-outline" title={remind ? `Напоминания в ${remind}` : 'Без напоминаний'}
            sub={notifyOff ? 'Уведомления запрещены в настройках телефона' : 'Можно поменять в «Прогрессе»'} />
        </Card>
        <Text style={{ color: c.muted, fontSize: 13 }}>Наборы, цель и напоминания можно поменять в любой момент.</Text>
        <Button title={flow.includes('account') ? 'Отлично, дальше' : 'Начать учить'} onPress={acceptPlan} />
      </>
    );
  } else if (step === 'account') {
    body = (
      <>
        <Text style={[styles.h1, { color: c.ink }]}>Сохраните прогресс</Text>
        <Text style={[styles.lead, { color: c.muted }]}>С аккаунтом план и выученные слова сохраняются в облаке и появляются на всех ваших устройствах.</Text>
        <AccountForm onDone={savePlan} />
        <Button title="Продолжить без аккаунта" kind="ghost" onPress={savePlan} />
      </>
    );
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={[styles.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      {step !== 'hello' ? (
        <View style={styles.top}>
          <Pressable accessibilityRole="button" accessibilityLabel="Назад" onPress={back} hitSlop={10} style={{ padding: 4 }}>
            <Ionicons name="chevron-back" size={26} color={c.ink} />
          </Pressable>
          {step !== 'signin' ? (
            <View style={styles.dots} accessibilityLabel={`Шаг ${at} из ${flow.length - 1}`}>
              {flow.slice(1).map((s, i) => (
                <View key={s} style={[styles.dot, { backgroundColor: i < at ? c.accent : c.line }]} />
              ))}
            </View>
          ) : null}
          <View style={{ width: 34 }} />
        </View>
      ) : null}
      <ScrollView contentContainerStyle={[styles.wrap, { paddingBottom: Math.max(insets.bottom, 16) + 16 }, step === 'hello' && styles.center]} keyboardShouldPersistTaps="handled">
        {body}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function PlanRow({ icon, title, sub }: { icon: keyof typeof Ionicons.glyphMap; title: string; sub: string }) {
  const c = useColors();
  return (
    <View style={styles.planRow}>
      <View style={[styles.planIcon, { backgroundColor: c.chip }]}><Ionicons name={icon} size={20} color={c.accent} /></View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600' }}>{title}</Text>
        <Text style={{ color: c.muted, fontSize: 14 }}>{sub}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 8 },
  dots: { flexDirection: 'row', gap: 6, flex: 1, justifyContent: 'center' },
  dot: { height: 6, flex: 1, maxWidth: 36, borderRadius: 3 },
  wrap: { padding: 20, gap: 14, flexGrow: 1 },
  center: { justifyContent: 'center' },
  hello: { alignItems: 'center', gap: 10 },
  flag: { fontSize: 64 },
  h1: { fontSize: 28, fontWeight: '700' },
  lead: { fontSize: 16, lineHeight: 22 },
  options: { gap: 10 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 2, borderRadius: 16, padding: 14 },
  emoji: { fontSize: 28 },
  optTitle: { fontSize: 17, fontWeight: '600' },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, fontSize: 17 },
  planRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  planIcon: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
});
