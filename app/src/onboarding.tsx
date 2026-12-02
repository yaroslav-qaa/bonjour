import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef } from 'react';
import { Animated, Easing, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { shadow, useColors } from './theme';
import { Button } from './ui';

type Icon = keyof typeof Ionicons.glyphMap;
type Tip = { title: string; intro?: string; points: { icon: Icon; text: string }[]; button: string; demo?: 'swipe' };

// A short guide shown the first time each screen is opened.
export const TIPS: Record<string, Tip> = {
  study: {
    title: 'Как учить',
    demo: 'swipe',
    points: [
      { icon: 'sync-outline', text: 'Нажмите, чтобы перевернуть' },
      { icon: 'checkmark-done-outline', text: 'Три раза «знаю», и слово выучено' },
      { icon: 'create-outline', text: 'RU–FR: «знаю» засчитается, когда слово написано по-французски' },
      { icon: 'bookmark-outline', text: 'Вверх и задержать: отложить в трудные слова' },
    ],
    button: 'Начать',
  },
  progress: {
    title: 'Прогресс',
    points: [
      { icon: 'flag-outline', text: 'Цель на день' },
      { icon: 'flame-outline', text: 'Серия растёт, когда цель выполнена' },
    ],
    button: 'Понятно',
  },
  sets: {
    title: 'Наборы',
    points: [
      { icon: 'camera-outline', text: 'Наборы создаются из ваших фото и файлов' },
      { icon: 'toggle-outline', text: 'Выключите набор, чтобы он не попадал в карточки' },
    ],
    button: 'Понятно',
  },
  import: {
    title: 'Слова из фото',
    points: [
      { icon: 'camera-outline', text: 'До 10 фото, PDF или текст' },
      { icon: 'create-outline', text: 'Лишние слова можно убрать' },
    ],
    button: 'Понятно',
  },
  book: {
    title: 'Учебник',
    points: [
      { icon: 'library-outline', text: 'Правила, текст и упражнения каждого урока' },
      { icon: 'school-outline', text: 'Тест в конце урока' },
      { icon: 'trophy-outline', text: '80% верных, и урок пройден' },
    ],
    button: 'Понятно',
  },
  grammar: {
    title: 'Грамматика',
    points: [
      { icon: 'book-outline', text: 'Правила с таблицами и примерами' },
      { icon: 'volume-medium-outline', text: 'Нажмите на пример, чтобы услышать' },
      { icon: 'checkmark-circle-outline', text: 'Проверь себя в конце темы' },
    ],
    button: 'Понятно',
  },
};

export function TipOverlay({ id, onDone }: { id: string; onDone: () => void }) {
  const tip = TIPS[id];
  const c = useColors();
  const insets = useSafeAreaInsets();
  const appear = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(appear, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [appear]);
  if (!tip) return null;
  return (
    <Animated.View style={[styles.backdrop, { opacity: appear }]} accessibilityViewIsModal>
      <Animated.View
        style={[styles.sheet, shadow, { backgroundColor: c.surface, paddingBottom: Math.max(insets.bottom, 16) + 8, transform: [{ translateY: appear.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) }] }]}
      >
        <ScrollView contentContainerStyle={{ gap: 14 }} bounces={false}>
          <Text style={[styles.title, { color: c.ink }]} accessibilityRole="header">{tip.title}</Text>
          {tip.intro ? <Text style={{ color: c.muted, fontSize: 16 }}>{tip.intro}</Text> : null}
          {tip.demo === 'swipe' ? <SwipeDemo /> : null}
          {tip.points.map((p, i) => (
            <View key={i} style={styles.point}>
              <View style={[styles.icon, { backgroundColor: c.soft }]}>
                <Ionicons name={p.icon} size={20} color={c.accent} />
              </View>
              <Text style={{ color: c.ink, fontSize: 15, flex: 1 }}>{p.text}</Text>
            </View>
          ))}
          <Button title={tip.button} onPress={onDone} style={{ marginTop: 4 }} />
        </ScrollView>
      </Animated.View>
    </Animated.View>
  );
}

/** A little card that swipes right ("Знаю") and left ("Не знаю") in a loop. */
function SwipeDemo() {
  const c = useColors();
  const x = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const move = (to: number) => Animated.timing(x, { toValue: to, duration: 550, easing: Easing.inOut(Easing.quad), useNativeDriver: true });
    const loop = Animated.loop(Animated.sequence([
      Animated.delay(300), move(70), Animated.delay(500), move(0),
      Animated.delay(300), move(-70), Animated.delay(500), move(0),
    ]));
    loop.start();
    return () => loop.stop();
  }, [x]);
  const rotate = x.interpolate({ inputRange: [-70, 0, 70], outputRange: ['-8deg', '0deg', '8deg'] });
  const yes = x.interpolate({ inputRange: [0, 60], outputRange: [0, 1], extrapolate: 'clamp' });
  const no = x.interpolate({ inputRange: [-60, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  return (
    <View style={[styles.demo, { backgroundColor: c.bg }]} accessible={false} importantForAccessibility="no-hide-descendants">
      <View style={styles.demoSideWrap}>
        <Ionicons name="arrow-back" size={18} color={c.noFg} />
        <Text style={[styles.demoSide, { color: c.noFg }]}>Не знаю</Text>
      </View>
      <Animated.View style={[styles.demoCard, shadow, { backgroundColor: c.surface, borderColor: c.line, borderWidth: StyleSheet.hairlineWidth, transform: [{ translateX: x }, { rotate }] }]}>
        <Text style={{ color: c.ink, fontSize: 20, fontWeight: '700' }}>Merci</Text>
        <Text style={{ color: c.muted, fontSize: 13 }}>Мерси</Text>
        <Animated.Text style={[styles.demoStamp, { color: c.ok, borderColor: c.ok, opacity: yes }]}>Знаю</Animated.Text>
        <Animated.Text style={[styles.demoStamp, { color: c.noFg, borderColor: c.noFg, opacity: no }]}>Не знаю</Animated.Text>
      </Animated.View>
      <View style={[styles.demoSideWrap, { alignItems: 'flex-end' }]}>
        <Ionicons name="arrow-forward" size={18} color={c.ok} />
        <Text style={[styles.demoSide, { color: c.ok }]}>Знаю</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: 'rgba(15,15,20,0.4)', justifyContent: 'flex-end', zIndex: 10 },
  sheet: { borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 20, paddingTop: 22, maxHeight: '88%', width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { fontSize: 26, fontWeight: '800', letterSpacing: -0.4 },
  point: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  icon: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  demo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', borderRadius: 16, paddingVertical: 18, paddingHorizontal: 12, overflow: 'hidden' },
  demoSideWrap: { width: 64, gap: 2 },
  demoSide: { fontSize: 13, fontWeight: '700' },
  demoCard: { width: 120, height: 84, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  demoStamp: { position: 'absolute', top: 6, fontSize: 11, fontWeight: '800', borderWidth: 2, borderRadius: 6, paddingHorizontal: 5, paddingVertical: 1 },
});
