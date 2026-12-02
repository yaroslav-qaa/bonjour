import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { checkWriting, spellDiff, writingNote, type Card } from './logic';
import { sayFrench } from './speech';
import { useColors } from './theme';

/**
 * The answer to a written word (cards typing check and exam): status, the right French with its sound,
 * and what was typed with the wrong letters marked, plus a note for accent and article mistakes.
 */
export function AnswerBox({ card, ok, status, icon, typed, children }: {
  card: Card; ok: boolean; status: string; icon: 'checkmark' | 'close' | 'eye-outline'; typed: string; children?: ReactNode;
}) {
  const c = useColors();
  const tone = ok ? c.ok : c.danger;
  const t = typed.trim();
  const showDiff = !!t && checkWriting(card.fr, t) !== 'exact';
  const diff = showDiff ? spellDiff(card.fr, t) : null;
  const note = showDiff ? writingNote(card.fr, t) : undefined;
  return (
    <View style={[styles.box, { borderColor: ok ? c.ok : c.line, backgroundColor: ok ? c.okBg : c.bg }]}>
      <View style={styles.row}>
        <View style={[styles.badge, { backgroundColor: tone }]}>
          <Ionicons name={icon} size={18} color="#FFFFFF" />
        </View>
        <Text style={{ color: tone, fontSize: 15, fontWeight: '700', flex: 1 }}>{status}</Text>
      </View>
      <View style={styles.row}>
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={[styles.fr, { color: c.ink }]} accessibilityLabel={card.fr}>
            {diff && diff.right !== card.fr ? card.fr : diff
              ? diff.want.map((s, k) => <Text key={k} style={s.ok ? null : { color: c.ok, textDecorationLine: 'underline' }}>{s.t}</Text>)
              : card.fr}
          </Text>
          {card.say ? <Text style={{ color: c.muted, fontSize: 15 }}>{card.say}</Text> : null}
        </View>
        <Pressable onPress={() => sayFrench(card.fr)} accessibilityLabel={'Послушать ' + card.fr} hitSlop={8} style={[styles.speak, { backgroundColor: c.surface }]}>
          <Ionicons name="volume-high" size={20} color={ok ? c.ok : c.ink} />
        </Pressable>
      </View>
      {diff ? (
        <View style={[styles.yours, { borderTopColor: c.line }]}>
          <View style={styles.yoursRow}>
            <Text style={{ color: c.muted, fontSize: 14 }}>Ваш ответ</Text>
            <Text style={{ fontSize: 16, flexShrink: 1, color: c.ink }} accessibilityLabel={'Ваш ответ ' + t}>
              {diff.got.map((s, k) => (
                <Text key={k} style={s.ok ? null : { color: c.danger, backgroundColor: c.dangerBg, fontWeight: '700' }}>{s.t}</Text>
              ))}
            </Text>
          </View>
          {note ? <Text style={{ color: ok ? c.muted : c.danger, fontSize: 14 }}>{note}</Text> : null}
        </View>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, padding: 16, gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  badge: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  fr: { fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  speak: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  yours: { borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 12, gap: 6 },
  yoursRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
});
