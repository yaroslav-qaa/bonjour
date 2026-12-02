import Ionicons from '@expo/vector-icons/Ionicons';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { AppState, Platform, Pressable, StyleSheet, Text, View, useColorScheme, useWindowDimensions } from 'react-native';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { reschedule } from './src/notify';
import { TIPS, TipOverlay } from './src/onboarding';
import { AccountScreen } from './src/screens/Account';
import { GrammarScreen } from './src/screens/Grammar';
import { ImportScreen } from './src/screens/Import';
import { ProgressScreen } from './src/screens/Progress';
import { SetsScreen } from './src/screens/Sets';
import { StudyScreen, type Review } from './src/screens/Study';
import { BookScreen } from './src/screens/Book';
import { WelcomeScreen } from './src/screens/Welcome';
import { BillingProvider, billingConfigured, useBilling } from './src/billing';
import { PaywallScreen } from './src/screens/Paywall';
import { StoreProvider, useStore } from './src/store';
import { shadow, useColors } from './src/theme';

type Tab = 'study' | 'sets' | 'book' | 'grammar';
// Progress opens from the day's progress on the cards screen; it has no tab of its own.
type Screen = Tab | 'progress' | 'import' | 'account';

const TABS: { id: Tab; label: string; icon: 'layers' | 'albums' | 'library' | 'book' }[] = [
  { id: 'study', label: 'Учить', icon: 'layers' },
  { id: 'sets', label: 'Наборы', icon: 'albums' },
  { id: 'book', label: 'Учебник', icon: 'library' },
  { id: 'grammar', label: 'Грамматика', icon: 'book' },
];

export default function App() {
  return (
    <SafeAreaProvider>
      <StoreProvider>
        <BillingProvider>
          <Main />
          <PortraitOnly />
        </BillingProvider>
      </StoreProvider>
    </SafeAreaProvider>
  );
}

/** Phones use the app upright only. The installed apps are locked to portrait; in a phone browser turned sideways this covers the app. */
function PortraitOnly() {
  const c = useColors();
  const { width, height } = useWindowDimensions();
  if (Platform.OS !== 'web' || width <= height || height >= 500) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.rotate, { backgroundColor: c.bg }]} accessibilityViewIsModal>
      <Ionicons name="phone-portrait-outline" size={44} color={c.accent} />
      <Text style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}>Поверните телефон</Text>
    </View>
  );
}

function Main() {
  const c = useColors();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 900; // computer or tablet in landscape: side menu instead of the bottom bar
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

  const tab: Tab = screen === 'import' ? 'sets' : screen === 'account' || screen === 'progress' ? 'study' : screen;

  if (!ready) return <View style={[styles.root, { backgroundColor: c.bg }]} />;
  if (!state.onboarded) {
    return (
      <View style={[styles.root, { backgroundColor: c.bg }]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <View style={[styles.main, wide && styles.narrowColumn]}><WelcomeScreen /></View>
      </View>
    );
  }
  // With the store connected, the app needs an active subscription or trial.
  if (billingConfigured && !billing.ready) return <View style={[styles.root, { backgroundColor: c.bg }]} />;
  if (billingConfigured && !billing.access.premium) {
    return (
      <View style={[styles.root, { backgroundColor: c.bg }]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <View style={[styles.main, wide && styles.narrowColumn]}><PaywallScreen onDone={() => {}} /></View>
      </View>
    );
  }

  const screens = (
    <>
      {/* Study stays mounted so a session survives switching tabs. */}
      <View style={[styles.main, screen !== 'study' && styles.hidden]}>
        <StudyScreen review={review} onReviewTaken={clearReview} go={setScreen} active={screen === 'study'} />
      </View>
      {screen === 'progress' ? <ProgressScreen onAccount={() => setScreen('account')} onBack={() => setScreen('study')} /> : null}
      {screen === 'account' ? <AccountScreen onBack={() => setScreen('progress')} /> : null}
      {screen === 'sets' ? (
        <SetsScreen onImport={() => setScreen('import')} onReview={(r) => { setReview(r); setScreen('study'); }} />
      ) : null}
      {screen === 'import' ? <ImportScreen onBack={() => setScreen('sets')} onSaved={() => setScreen('sets')} /> : null}
      {/* The textbook stays mounted so an open lesson or test survives switching tabs. */}
      <View style={[styles.main, screen !== 'book' && styles.hidden]}>
        <BookScreen active={screen === 'book'} />
      </View>
      {/* Grammar stays mounted so the open topic and its answers survive switching tabs. */}
      <View style={[styles.main, screen !== 'grammar' && styles.hidden]}>
        <GrammarScreen active={screen === 'grammar'} />
      </View>
    </>
  );
  const tips = ready && TIPS[screen] && !state.seen.includes(screen) ? <TipOverlay key={screen} id={screen} onDone={() => markSeen(screen)} /> : null;

  if (wide) {
    return (
      <View style={[styles.root, styles.row, { backgroundColor: c.bg }]}>
        <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
        <View style={[styles.side, { backgroundColor: c.surface, borderRightColor: c.line }]} accessibilityRole="tablist">
          <View style={styles.brand}>
            <View style={[styles.logo, { backgroundColor: c.accent }]}>
              <Ionicons name="chatbubble-ellipses" size={20} color={c.onAccent} />
            </View>
            <Text style={[styles.brandText, { color: c.ink }]}>Bonjour</Text>
          </View>
          {TABS.map((t) => {
            const on = tab === t.id;
            return (
              <Pressable
                key={t.id} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: on }}
                onPress={() => setScreen(t.id)}
                style={(st) => [styles.sideBtn, on ? { backgroundColor: c.soft } : (st as { hovered?: boolean }).hovered || st.pressed ? { backgroundColor: c.chip } : null]}
              >
                <Ionicons name={on ? t.icon : `${t.icon}-outline`} size={22} color={on ? c.accent : c.muted} />
                <Text style={[styles.sideLabel, { color: on ? c.accent : c.ink, fontWeight: on ? '700' : '500' }]}>{t.label}</Text>
              </Pressable>
            );
          })}
          {screen === 'study' ? (
            <Text style={[styles.keys, { color: c.muted }]}>→ знаю   ← не знаю   пробел</Text>
          ) : null}
        </View>
        <View style={styles.main}>
          <View style={[styles.main, styles.column]}>{screens}</View>
          {tips}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: c.bg, paddingTop: insets.top }]}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <View style={styles.main}>{screens}</View>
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
      {tips}
    </View>
  );
}

const styles = StyleSheet.create({
  rotate: { alignItems: 'center', justifyContent: 'center', gap: 12, zIndex: 100 },
  root: { flex: 1, overflow: 'hidden' },
  main: { flex: 1 },
  hidden: { display: 'none' },
  row: { flexDirection: 'row' },
  column: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingTop: 16 },
  narrowColumn: { width: '100%', maxWidth: 560, alignSelf: 'center' },
  side: { width: 248, borderRightWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, paddingVertical: 22, gap: 4 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 10, marginBottom: 22 },
  logo: { width: 36, height: 36, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  brandText: { fontSize: 22, fontWeight: '800', letterSpacing: -0.4 },
  sideBtn: { flexDirection: 'row', alignItems: 'center', gap: 12, height: 46, borderRadius: 12, paddingHorizontal: 12 },
  sideLabel: { fontSize: 16 },
  keys: { fontSize: 12, lineHeight: 17, marginTop: 'auto', paddingHorizontal: 10 },
  navWrap: { paddingHorizontal: 14, paddingTop: 6 },
  nav: { flexDirection: 'row', alignItems: 'center', borderRadius: 30, borderWidth: StyleSheet.hairlineWidth, padding: 6, gap: 4 },
  navBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 46, borderRadius: 23, paddingHorizontal: 10 },
  navOn: { flexGrow: 0, flexShrink: 0, flexBasis: 'auto', paddingHorizontal: 16 },
  navLabel: { fontSize: 14, fontWeight: '700' },
});
