import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { shadow, useColors } from './theme';

export function Button({
  title, onPress, kind = 'primary', disabled, style,
}: { title: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'no'; disabled?: boolean; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  const bg = kind === 'primary' ? c.accent : kind === 'no' ? c.noBg : 'transparent';
  const fg = kind === 'primary' ? c.onAccent : kind === 'no' ? c.noFg : c.ink;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        { backgroundColor: bg, borderColor: kind === 'ghost' ? c.line : bg, opacity: disabled ? 0.35 : pressed ? 0.75 : 1 },
        style,
      ]}
    >
      <Text style={[styles.btnText, { color: fg }]}>{title}</Text>
    </Pressable>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: on ? c.accent : c.chip }]}
    >
      <Text style={{ color: on ? c.onAccent : c.ink, fontWeight: '600', fontSize: 14 }}>{label}</Text>
    </Pressable>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[styles.card, shadow, { backgroundColor: c.surface }, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: ReactNode }) {
  const c = useColors();
  return <Text style={[styles.section, { color: c.muted }]}>{children}</Text>;
}

export function Bar({ value }: { value: number }) {
  const c = useColors();
  return (
    <View style={[styles.bar, { backgroundColor: c.chip }]}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', backgroundColor: c.accent }} />
    </View>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: 14, paddingVertical: 13, paddingHorizontal: 18, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  btnText: { fontWeight: '700', fontSize: 16 },
  chip: { borderRadius: 999, paddingVertical: 8, paddingHorizontal: 14 },
  card: { borderRadius: 18, padding: 16 },
  section: { fontSize: 13, fontWeight: '600', letterSpacing: 0.8, textTransform: 'uppercase', marginTop: 18, marginBottom: 8, marginHorizontal: 2 },
  bar: { height: 4, borderRadius: 4, overflow: 'hidden' },
});
