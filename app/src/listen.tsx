import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Card } from './logic';
import { playClips, type Clip } from './speech';
import { shadow, useColors } from './theme';
import { fetched, fetchVoices, RECORDED, voiceKey } from './voices';

// Listening to a set: each word in French, then in Russian, a short pause, then the next word.
const AFTER_FR = 1000; // ms between the French and the Russian
const AFTER_RU = 4000; // ms before the next word

export type Listening = { id: string; title: string; cards: Card[]; i: number; phase: 'fr' | 'ru' };

export function useListen() {
  const [now, setNow] = useState<Listening | null>(null);
  const stopRef = useRef<(() => void) | undefined>(undefined);

  const stop = useCallback(() => {
    stopRef.current?.();
    stopRef.current = undefined;
    setNow(null);
  }, []);

  /** Call from a tap: the first word starts right away (browsers only allow sound that starts in a tap). */
  const start = useCallback((id: string, title: string, cards: Card[]) => {
    stopRef.current?.();
    if (!cards.length) { setNow(null); return; }
    const clips: Clip[] = cards.flatMap((c) => [{ text: c.fr, lang: 'fr' as const }, { text: c.ru, lang: 'ru' as const }]);
    // Russian audio (and French for imported words) comes from the server; fetch it while the first word plays.
    const ruReady = fetchVoices(cards.map((c) => c.ru), 'ru');
    const frReady = fetchVoices(cards.map((c) => c.fr), 'fr');
    setNow({ id, title, cards, i: 0, phase: 'fr' });
    stopRef.current = playClips(clips, {
      pauseAfter: (i) => (i % 2 === 0 ? AFTER_FR : AFTER_RU),
      onClip: (i) => setNow({ id, title, cards, i: Math.floor(i / 2), phase: i % 2 ? 'ru' : 'fr' }),
      onDone: () => { stopRef.current = undefined; setNow(null); },
      ready: (i) => {
        const key = voiceKey(clips[i].text, clips[i].lang);
        if (RECORDED.has(key) || fetched.has(key)) return undefined;
        return clips[i].lang === 'ru' ? ruReady : frReady;
      },
    });
  }, []);

  useEffect(() => () => stopRef.current?.(), []);
  return { now, start, stop };
}

/** Round play/stop button for a set. */
export function ListenButton({ playing, onPress, title }: { playing: boolean; onPress: () => void; title: string }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="button" accessibilityLabel={(playing ? 'Остановить ' : 'Слушать ') + title}
      style={({ pressed }) => [styles.btn, { backgroundColor: playing ? c.accent : c.soft, opacity: pressed ? 0.7 : 1 }]}>
      <Ionicons name={playing ? 'stop' : 'play'} size={16} color={playing ? c.onAccent : c.accent} style={playing ? undefined : { marginLeft: 2 }} />
    </Pressable>
  );
}

/** What is being read right now, with a stop button. */
export function ListenBar({ now, onStop }: { now: Listening | null; onStop: () => void }) {
  const c = useColors();
  if (!now) return null;
  const card = now.cards[now.i];
  return (
    <View style={[styles.bar, shadow, { backgroundColor: c.surface, borderColor: c.line }]} accessibilityLiveRegion="polite">
      <View style={[styles.wave, { backgroundColor: c.soft }]}>
        <Ionicons name="headset" size={20} color={c.accent} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={{ color: c.muted, fontSize: 13 }} numberOfLines={1}>{now.title} · {now.i + 1} / {now.cards.length}</Text>
        <Text style={{ color: now.phase === 'fr' ? c.ink : c.muted, fontSize: 18, fontWeight: '800' }} numberOfLines={1}>{card?.fr}</Text>
        <Text style={{ color: now.phase === 'ru' ? c.accent : c.muted, fontSize: 15, fontWeight: '600' }} numberOfLines={1}>{card?.ru}</Text>
      </View>
      <Pressable onPress={onStop} hitSlop={8} accessibilityRole="button" accessibilityLabel="Остановить"
        style={({ pressed }) => [styles.stop, { backgroundColor: c.accent, opacity: pressed ? 0.8 : 1 }]}>
        <Ionicons name="stop" size={18} color={c.onAccent} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, padding: 12, marginTop: 12 },
  wave: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  stop: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
