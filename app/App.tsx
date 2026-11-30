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
import { StoreProvider, useStore } from './src/store';
import { useColors } from './src/theme';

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
        <Main />
      </StoreProvider>
    </SafeAreaProvider>
  );
}

function Main() {
  const c = useColors();
  const scheme = useColorScheme();
  const insets = useSafeAreaInsets();
  const { ready, state, markSeen } = useStore();
  const [screen, setScreen] = useState<Screen>('study');
  const [review, setReview] = useState<Review | null>(null);
  const clearReview = useCallback(() => setReview(null), []);

  // Keep the next two weeks of reminders in line with today's progress.
  const { reminders, days, goal } = state;
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => { reschedule(reminders.on, reminders.times, days, goal).catch(() => {}); }, 1500);
    return () => clearTimeout(t);
  }, [ready, reminders, days, goal]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && ready) reschedule(reminders.on, reminders.times, days, goal).catch(() => {});
    });
    return () => sub.remove();
  }, [ready, reminders, days, goal]);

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
      <View style={[styles.nav, { backgroundColor: c.surface, borderTopColor: c.line, paddingBottom: Math.max(insets.bottom, 6) }]} accessibilityRole="tablist">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <Pressable key={t.id} accessibilityRole="tab" accessibilityState={{ selected: on }} onPress={() => setScreen(t.id)} style={styles.navBtn}>
              <Ionicons name={on ? t.icon : `${t.icon}-outline`} size={23} color={on ? c.accent : c.muted} />
              <Text style={{ fontSize: 11, fontWeight: on ? '700' : '500', color: on ? c.accent : c.muted }}>{t.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {ready && TIPS[screen] && !state.seen.includes(screen) ? <TipOverlay key={screen} id={screen} onDone={() => markSeen(screen)} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  main: { flex: 1 },
  hidden: { display: 'none' },
  nav: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8 },
  navBtn: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 2 },
});
