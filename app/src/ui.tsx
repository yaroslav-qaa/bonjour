import Ionicons from '@expo/vector-icons/Ionicons';
import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Switch, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { radius, shadow, useColors } from './theme';

export type IconName = keyof typeof Ionicons.glyphMap;

export function Button({
  title, onPress, kind = 'primary', disabled, style, icon,
}: {
  title: string; onPress: () => void; kind?: 'primary' | 'ghost' | 'no' | 'text'; disabled?: boolean;
  style?: StyleProp<ViewStyle>; icon?: IconName;
}) {
  const c = useColors();
  const bg = kind === 'primary' ? c.accent : kind === 'no' ? c.noBg : kind === 'ghost' ? c.surface : 'transparent';
  const fg = kind === 'primary' ? c.onAccent : kind === 'no' ? c.noFg : kind === 'text' ? c.accent : c.ink;
  const border = kind === 'ghost' ? c.line : 'transparent';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.btn,
        kind === 'text' && styles.btnText,
        { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 },
        style,
      ]}
    >
      {icon ? <Ionicons name={icon} size={19} color={fg} /> : null}
      <Text style={[styles.btnLabel, { color: fg }]} numberOfLines={1}>{title}</Text>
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

/** A row of equal options, one selected (like iOS segmented control). */
export function Segmented<T extends string | number>({
  options, value, onChange, style,
}: { options: { value: T; label: string }[]; value: T; onChange: (v: T) => void; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return (
    <View style={[styles.seg, { backgroundColor: c.chip }, style]} accessibilityRole="radiogroup">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)} accessibilityRole="radio" accessibilityState={{ selected: on }} onPress={() => onChange(o.value)}
            style={[styles.segBtn, on && [{ backgroundColor: c.surface }, shadow]]}
          >
            <Text style={{ fontSize: 14, fontWeight: on ? '700' : '600', color: on ? c.accent : c.muted }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const c = useColors();
  return <View style={[styles.card, shadow, { backgroundColor: c.surface, borderColor: c.line }, style]}>{children}</View>;
}

/** Large screen title with an optional line under it and a control on the right. */
export function Header({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  const c = useColors();
  return (
    <View style={styles.header}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.h1, { color: c.ink }]} accessibilityRole="header" numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={[styles.sub, { color: c.muted }]} numberOfLines={1}>{subtitle}</Text> : null}
      </View>
      {right}
    </View>
  );
}

/** "‹ Back" link above a sub-screen's header. */
export function BackLink({ label, onPress }: { label: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={styles.back} hitSlop={10}>
      <Ionicons name="chevron-back" size={22} color={c.accent} />
      <Text style={{ color: c.accent, fontWeight: '600', fontSize: 16 }}>{label}</Text>
    </Pressable>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: { label: string; onPress: () => void } }) {
  const c = useColors();
  return (
    <View style={styles.sectionRow}>
      <Text style={[styles.section, { color: c.ink }]} accessibilityRole="header">{children}</Text>
      {action ? (
        <Pressable accessibilityRole="button" onPress={action.onPress} hitSlop={10}>
          <Text style={{ color: c.accent, fontWeight: '600', fontSize: 14 }}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

/** An icon on a soft pink circle. */
export function IconTile({ icon, size = 40, tone = 'accent' }: { icon: IconName; size?: number; tone?: 'accent' | 'solid' | 'neutral' | 'ok' }) {
  const c = useColors();
  const bg = tone === 'ok' ? c.ok : tone === 'solid' ? c.accent : tone === 'neutral' ? c.chip : c.soft;
  const fg = tone === 'ok' || tone === 'solid' ? c.onAccent : tone === 'neutral' ? c.muted : c.accent;
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Ionicons name={icon} size={Math.round(size * 0.5)} color={fg} />
    </View>
  );
}

/** One line of a grouped list inside a Card: icon, title, detail, and something on the right. */
export function Row({
  icon, title, sub, right, onPress, first, chevron, danger,
}: {
  icon?: IconName; title: string; sub?: string; right?: ReactNode; onPress?: () => void; first?: boolean; chevron?: boolean; danger?: boolean;
}) {
  const c = useColors();
  const body = (
    <View style={[styles.row, !first && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
      {icon ? <IconTile icon={icon} size={36} /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[styles.rowTitle, { color: danger ? c.danger : c.ink }]} numberOfLines={2}>{title}</Text>
        {sub ? <Text style={[styles.rowSub, { color: c.muted }]} numberOfLines={2}>{sub}</Text> : null}
      </View>
      {right && onPress ? (
        // Taps on the controls on the right (switches, buttons) must not also open the row.
        <View onStartShouldSetResponder={() => true} onResponderTerminationRequest={() => false}
          {...(Platform.OS === 'web' ? { onClick: (e: { stopPropagation: () => void }) => e.stopPropagation() } : null)}>{right}</View>
      ) : right}
      {chevron ? <Ionicons name="chevron-forward" size={18} color={c.muted} /> : null}
    </View>
  );
  if (!onPress) return body;
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
      {body}
    </Pressable>
  );
}

export function Toggle({ value, onChange, label }: { value: boolean; onChange: (v: boolean) => void; label: string }) {
  const c = useColors();
  return (
    <Switch
      value={value} onValueChange={onChange} accessibilityLabel={label}
      trackColor={{ true: c.accent, false: c.line }} thumbColor="#FFFFFF" ios_backgroundColor={c.line}
      {...(Platform.OS === 'web' ? { activeThumbColor: '#FFFFFF' } : {})}
    />
  );
}

export function Bar({ value, height = 6 }: { value: number; height?: number }) {
  const c = useColors();
  return (
    <View style={[styles.bar, { backgroundColor: c.chip, height, borderRadius: height }]}>
      <View style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, height: '100%', backgroundColor: c.accent, borderRadius: height }} />
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    borderRadius: radius.pill, minHeight: 52, paddingHorizontal: 22, flexDirection: 'row', gap: 8,
    alignItems: 'center', justifyContent: 'center', borderWidth: 1,
  },
  btnText: { minHeight: 40, paddingHorizontal: 8 },
  btnLabel: { fontWeight: '700', fontSize: 16 },
  chip: { borderRadius: radius.pill, paddingVertical: 9, paddingHorizontal: 16 },
  seg: { flexDirection: 'row', borderRadius: 12, padding: 3, gap: 2 },
  segBtn: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 8, paddingHorizontal: 10, borderRadius: 10 },
  card: { borderRadius: radius.card, padding: 16, borderWidth: StyleSheet.hairlineWidth },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingTop: 10, paddingBottom: 6 },
  h1: { fontSize: 32, fontWeight: '800', letterSpacing: -0.6 },
  sub: { fontSize: 15, marginTop: 2 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start', marginLeft: -6, paddingVertical: 6 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 26, marginBottom: 10, marginHorizontal: 2 },
  section: { fontSize: 19, fontWeight: '700', letterSpacing: -0.2 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  rowSub: { fontSize: 13, marginTop: 2 },
  bar: { overflow: 'hidden' },
});
