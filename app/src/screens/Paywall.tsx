import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { formatDate, TRIAL_DAYS, useBilling, type Plan } from '../billing';
import { shadow, useColors } from '../theme';
import { Button, IconTile, type IconName } from '../ui';

const TERMS = process.env.EXPO_PUBLIC_TERMS_URL || 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
const PRIVACY = process.env.EXPO_PUBLIC_PRIVACY_URL || '';

const BENEFITS: { icon: IconName; text: string }[] = [
  { icon: 'albums-outline', text: 'Все 47 наборов и новые темы' },
  { icon: 'camera-outline', text: 'Свои наборы из фото и документов' },
  { icon: 'map-outline', text: 'Личный план и напоминания' },
  { icon: 'cloud-done-outline', text: 'Прогресс на всех устройствах' },
];

/** Subscription step: 14 days free, then a yearly or monthly plan from the App Store / Google Play. */
export function PaywallScreen({ onDone }: { onDone: () => void }) {
  const c = useColors();
  const insets = useSafeAreaInsets();
  const { plans, demo, buy, restore, access } = useBilling();
  const [chosen, setChosen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const plan = plans.find((p) => p.id === chosen) ?? plans[0];
  useEffect(() => { if (access.premium) onDone(); }, [access.premium, onDone]);

  const trial = plan?.trialDays || 0;
  const end = Date.now() + (trial || TRIAL_DAYS) * 864e5;
  const store = Platform.OS === 'android' ? 'Google Play' : 'App Store';

  const start = async () => {
    if (!plan || busy) return;
    setBusy(true);
    setError('');
    const r = await buy(plan);
    setBusy(false);
    if (!r.ok && r.error) setError(r.error); // on success the effect above moves on
  };
  const doRestore = async () => {
    setBusy(true);
    const r = await restore();
    setBusy(false);
    if (!r.ok && r.error) setError(r.error);
  };

  const label = (p: Plan) => (p.kind === 'annual' ? 'Год' : 'Месяц');
  const priceLine = (p: Plan) => (p.kind === 'annual' ? `${p.price} в год` : `${p.price} в месяц`);

  return (
    <View style={[styles.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <ScrollView contentContainerStyle={styles.wrap}>
        <View style={{ alignItems: 'center', gap: 10, marginTop: 8 }}>
          <IconTile icon="diamond" size={60} tone="solid" />
          <Text style={[styles.h1, { color: c.ink }]} accessibilityRole="header">
            {trial ? `${trial} дней бесплатно` : 'Bonjour Premium'}
          </Text>
          <Text style={[styles.lead, { color: c.muted }]}>Полный доступ ко всему. Отменить можно в любой момент.</Text>
        </View>

        {plans.length ? (
          <View style={{ gap: 10 }}>
            {plans.map((p) => {
              const on = p.id === plan?.id;
              return (
                <Pressable
                  key={p.id} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => setChosen(p.id)}
                  style={[styles.plan, { backgroundColor: on ? c.soft : c.surface, borderColor: on ? c.accent : c.line }]}
                >
                  <Ionicons name={on ? 'radio-button-on' : 'radio-button-off'} size={22} color={on ? c.accent : c.muted} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}>{label(p)}</Text>
                    <Text style={{ color: c.muted, fontSize: 14 }}>
                      {priceLine(p)}{p.perMonth ? ` · ${p.perMonth} в месяц` : ''}
                    </Text>
                  </View>
                  {p.kind === 'annual' ? <Text style={[styles.badge, { backgroundColor: c.accent, color: c.onAccent }]}>Выгоднее</Text> : null}
                </Pressable>
              );
            })}
          </View>
        ) : (
          <View style={styles.loading}><ActivityIndicator color={c.accent} /><Text style={{ color: c.muted }}>Загружаю цены из {store}…</Text></View>
        )}

        <View style={[styles.card, shadow, { backgroundColor: c.surface, borderColor: c.line }]}>
          {BENEFITS.map((b) => (
            <View key={b.text} style={styles.benefit}>
              <IconTile icon={b.icon} size={34} />
              <Text style={{ color: c.ink, fontSize: 15, fontWeight: '600', flex: 1 }}>{b.text}</Text>
              <Ionicons name="checkmark" size={20} color={c.accent} />
            </View>
          ))}
        </View>

        {trial ? (
          <View style={styles.timeline}>
            {[
              { icon: 'lock-open' as IconName, title: 'Сегодня', text: 'Полный доступ, без оплаты' },
              { icon: 'notifications' as IconName, title: formatDate(end - 2 * 864e5), text: 'Напомним, что пробный период заканчивается' },
              { icon: 'card' as IconName, title: formatDate(end), text: plan ? `Первая оплата: ${priceLine(plan)}` : 'Первая оплата' },
            ].map((s, i, all) => (
              <View key={i} style={styles.step}>
                <View style={{ alignItems: 'center' }}>
                  <IconTile icon={s.icon} size={34} tone={i === 0 ? 'solid' : 'accent'} />
                  {i < all.length - 1 ? <View style={[styles.stepLine, { backgroundColor: c.soft }]} /> : null}
                </View>
                <View style={{ flex: 1, paddingTop: 2 }}>
                  <Text style={{ color: c.ink, fontWeight: '700', fontSize: 15 }}>{s.title}</Text>
                  <Text style={{ color: c.muted, fontSize: 14 }}>{s.text}</Text>
                </View>
              </View>
            ))}
          </View>
        ) : null}

        {error ? <Text style={[styles.err, { backgroundColor: c.dangerBg, color: c.danger }]}>{error}</Text> : null}
        {demo ? (
          <Text style={[styles.small, { color: c.muted }]}>Демо-режим: магазин ещё не подключён, цены для примера, оплаты не будет.</Text>
        ) : null}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 12), backgroundColor: c.bg, borderTopColor: c.line }]}>
        {busy ? (
          <View style={[styles.busy, { backgroundColor: c.accent }]}><ActivityIndicator color={c.onAccent} /></View>
        ) : (
          <Button title={trial ? 'Попробовать бесплатно' : 'Оформить подписку'} onPress={start} disabled={!plan} />
        )}
        <Text style={[styles.small, { color: c.muted }]}>
          {plan
            ? (trial ? `${trial} дней бесплатно, потом ${priceLine(plan)}. ` : `${priceLine(plan)}. `) +
              `Подписка продлевается автоматически, пока вы её не отмените в настройках ${store} хотя бы за сутки до конца периода.`
            : ''}
        </Text>
        <View style={styles.links}>
          <Pressable accessibilityRole="button" onPress={doRestore} hitSlop={8}><Text style={[styles.link, { color: c.accent }]}>Восстановить покупки</Text></Pressable>
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL(TERMS)} hitSlop={8}><Text style={[styles.link, { color: c.muted }]}>Условия</Text></Pressable>
          {PRIVACY ? (
            <Pressable accessibilityRole="link" onPress={() => Linking.openURL(PRIVACY)} hitSlop={8}><Text style={[styles.link, { color: c.muted }]}>Конфиденциальность</Text></Pressable>
          ) : null}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  wrap: { padding: 20, gap: 18, paddingBottom: 24 },
  h1: { fontSize: 30, fontWeight: '800', letterSpacing: -0.6, textAlign: 'center' },
  lead: { fontSize: 16, textAlign: 'center', lineHeight: 22, maxWidth: 320 },
  card: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingVertical: 6 },
  benefit: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9 },
  timeline: { paddingHorizontal: 4 },
  step: { flexDirection: 'row', gap: 14 },
  stepLine: { width: 3, flex: 1, minHeight: 14, marginVertical: 3, borderRadius: 2 },
  plan: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1.5, borderRadius: 18, padding: 16 },
  badge: { fontSize: 12, fontWeight: '800', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden' },
  loading: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', padding: 16 },
  err: { borderRadius: 14, padding: 14, fontSize: 14, overflow: 'hidden' },
  footer: { paddingHorizontal: 20, paddingTop: 12, gap: 10, borderTopWidth: StyleSheet.hairlineWidth },
  busy: { borderRadius: 999, minHeight: 52, alignItems: 'center', justifyContent: 'center' },
  small: { fontSize: 12, textAlign: 'center', lineHeight: 17 },
  links: { flexDirection: 'row', justifyContent: 'center', gap: 20 },
  link: { fontSize: 13, fontWeight: '600' },
});
