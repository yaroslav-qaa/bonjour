import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Pressable, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { reschedule } from './src/notify';
import { TIPS, TipOverlay } from './src/onboarding';
import { AccountScreen } from './src/screens/Account';
import { DictionaryScreen } from './src/screens/Dictionary';
import { ImportScreen } from './src/screens/Import';
import { ProgressScreen } from './src/screens/Progress';
import { SetsScreen } from './src/screens/Sets';
import { StudyScreen, type Review } from './src/screens/Study';
import { WelcomeScreen } from './src/screens/Welcome';
import { WriteScreen } from './src/screens/Write';
import { BillingProvider, billingConfigured, useBilling } from './src/billing';
import { PaywallScreen } from './src/screens/Paywall';
import { StoreProvider, useStore } from './src/store';
import { shadow, useColors } from './src/theme';

type Tab = 'study' | 'progress' | 'sets' | 'write' | 'dict';
type Screen = Tab | 'import' | 'account';

const TABS: { id: Tab; label: string; icon: 'layers' | 'stats-chart' | 'albums' | 'create' | 'book' }[] = [
  { id: 'study', label: 'Учить', icon: 'layers' },
  { id: 'progress', label: 'Прогресс', icon: 'stats-chart' },
  { id: 'sets', label: 'Наборы', icon: 'albums' },
  { id: 'write', label: 'Письмо', icon: 'create' },
  { id: 'dict', label: 'Словарь', icon: 'book' },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <BillingProvider>
          <Main />
        </BillingProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function Main() {
  const c = useColors();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { ready, state, markSeen } = useStore();
  const billing = useBilling();
  const trialEnd = billing.access.trial && billing.access.willRenew ? billing.access.until : null;
  const [screen, setScreen] = useState<Screen>('study');
  const [review, setReview] = useState<Review | null>(null);
  const clearReview = useCallback(() => setReview(null), []);

  // Keep the next two weeks of reminders in line with today's progress.
  const { reminders, days, goal } = state;
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => { reschedule(reminders.on, reminders.times, days, goal, trialEnd).catch(() => {}); }, 1500);
    return () => clearTimeout(t);
  }, [ready, reminders, days, goal, trialEnd]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && ready) reschedule(reminders.on, reminders.times, days, goal, trialEnd).catch(() => {});
    });
    return () => sub.remove();
  }, [ready, reminders, days, goal, trialEnd]);

  const tab: Tab = screen === 'import' ? 'sets' : screen === 'account' ? 'progress' : screen;

  if (!ready) return <View style={[styles.root, { backgroundColor: c.bg }]} />;
  if (!state.onboarded) {
    return (
      <View style={[styles.root, { backgroundColor: c.bg }]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <WelcomeScreen />
      </View>
    );
  }
  // With the store connected, the app needs an active subscription or trial.
  if (billingConfigured && !billing.ready) return <View style={[styles.root, { backgroundColor: c.bg }]} />;
  if (billingConfigured && !billing.access.premium) {
    return (
      <View style={[styles.root, { backgroundColor: c.bg }]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <PaywallScreen onDone={() => {}} />
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View style={styles.main}>
        {/* Study stays mounted so a session survives switching tabs. */}
        <View style={[styles.main, screen !== 'study' && styles.hidden]}>
          <StudyScreen review={review} onReviewTaken={clearReview} go={setScreen} />
        </View>
        {screen === 'progress' ? <ProgressScreen onAccount={() => setScreen('account')} /> : null}
        {screen === 'account' ? <AccountScreen onBack={() => setScreen('progress')} /> : null}
        {screen === 'sets' ? (
          <SetsScreen onImport={() => setScreen('import')} onReview={(r) => { setReview(r); setScreen('study'); }} />
        ) : null}
        {screen === 'import' ? <ImportScreen onBack={() => setScreen('sets')} onSaved={() => setScreen('sets')} /> : null}
        {screen === 'write' ? <WriteScreen /> : null}
        {screen === 'dict' ? <DictionaryScreen /> : null}
      </View>
      <View style={[styles.navWrap, { paddingBottom: Math.max(insets.bottom - 6, 10) }]}>
        <View style={[styles.nav, shadow, { backgroundColor: c.surface, borderColor: c.line }]} accessibilityRole="tablist">
          {TABS.map((t) => {
            const on = tab === t.id;
            return (
              <Pressable
                key={t.id} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: on }}
                onPress={() => setScreen(t.id)} hitSlop={4}
                style={[styles.navBtn, on && [styles.navOn, { backgroundColor: c.soft }]]}
              >
                <Ionicons name={on ? t.icon : `${t.icon}-outline`} size={22} color={on ? c.accent : c.muted} />
                {on ? <Text style={[styles.navLabel, { color: c.accent }]}>{t.label}</Text> : null}
              </Pressable>
            );
          })}
        </View>
      </View>
      {ready && TIPS[screen] && !state.seen.includes(screen) ? <TipOverlay key={screen} id={screen} onDone={() => markSeen(screen)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  main: { flex: 1 },
  hidden: { display: 'none' },
  navWrap: { paddingHorizontal: 14, paddingTop: 6 },
  nav: { flexDirection: 'row', alignItems: 'center', borderRadius: 30, borderWidth: StyleSheet.hairlineWidth, padding: 6, gap: 4 },
  navBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 46, borderRadius: 23, paddingHorizontal: 10 },
  navOn: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', paddingHorizontal: 16 },
  navLabel: { fontSize: 14, fontWeight: '700' },
});
