import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { unlockBook } from '../bookFull';
import type { Block } from '../sealed';
import { sayFrench } from '../speech';
import { useColors } from '../theme';
import { Button, Card } from '../ui';

function Speak({ fr }: { fr: string }) {
  const c = useColors();
  return (
    <Pressable onPress={() => sayFrench(fr)} hitSlop={8} accessibilityLabel="Произнести" style={({ pressed }) => ({ opacity: pressed ? 0.5 : 1 })}>
      <Ionicons name="volume-high-outline" size={18} color={c.accent} />
    </Pressable>
  );
}

/** The password card shown while the book's full text is locked. */
export function UnlockCard() {
  const c = useColors();
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const go = async () => {
    if (!pw.trim() || busy) return;
    setBusy(true); setWrong(false);
    const ok = await unlockBook(pw);
    setBusy(false);
    if (!ok) setWrong(true);
  };
  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="lock-closed-outline" size={18} color={c.accent} />
        <Text style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}>Полный текст книги</Text>
      </View>
      <Text style={{ color: c.muted, fontSize: 14 }}>Введите пароль один раз на этом устройстве.</Text>
      <TextInput
        value={pw} onChangeText={(t) => { setPw(t); setWrong(false); }} onSubmitEditing={go}
        placeholder="Пароль" placeholderTextColor={c.muted} secureTextEntry autoCapitalize="none" autoCorrect={false}
        style={[styles.input, { color: c.ink, borderColor: wrong ? c.danger : c.line, backgroundColor: c.surface }]}
      />
      {wrong ? <Text style={{ color: c.danger, fontSize: 14 }}>Неверный пароль</Text> : null}
      <Button title={busy ? 'Открываю…' : 'Открыть'} onPress={go} disabled={busy || !pw.trim()} />
    </Card>
  );
}

/** A lesson's full text, section by section, in the app's style. */
export function FullText({ blocks }: { blocks: Block[] }) {
  const c = useColors();
  // Cut into cards at each top heading.
  const cards: Block[][] = [];
  for (const b of blocks) {
    if (b.t === 'h' || !cards.length) cards.push([]);
    cards[cards.length - 1].push(b);
  }
  return (
    <>
      {cards.map((card, k) => (
        <Card key={k} style={{ gap: 8 }}>
          {card.map((b, j) => {
            const prev = card[j - 1];
            switch (b.t) {
              case 'h': return <Text key={j} style={[styles.h, { color: c.ink }]} accessibilityRole="header">{b.s}</Text>;
              case 'h2': return <Text key={j} style={[styles.h2, { color: c.accent }]}>{b.s}</Text>;
              case 'p': return <Text key={j} style={[styles.p, { color: c.ink }]}>{b.s}</Text>;
              case 'fr': return (
                <View key={j} style={[styles.fr, { backgroundColor: c.soft }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600' }}>{b.fr}</Text>
                    {b.ru ? <Text style={{ color: c.muted, fontSize: 14, marginTop: 2 }}>{b.ru}</Text> : null}
                  </View>
                  <Speak fr={b.fr} />
                </View>
              );
              case 'w': return (
                <View key={j} style={[styles.w, prev?.t === 'w' && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: c.ink, fontSize: 16, fontWeight: '700' }}>{b.fr}</Text>
                    <Text style={{ color: c.muted, fontSize: 14, marginTop: 1 }}>{b.ru}</Text>
                  </View>
                  <Speak fr={b.fr} />
                </View>
              );
              case 'row': {
                if (prev?.t === 'row') return null; // drawn with the first row of its table
                const rows: string[][] = [];
                for (let i = j; card[i]?.t === 'row'; i++) rows.push((card[i] as { c: string[] }).c);
                return (
                  <View key={j} style={[styles.table, { borderColor: c.line }]}>
                    {rows.map((r, i) => (
                      <View key={i} style={[styles.row, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                        {r.map((cell, q) => <Text key={q} style={[styles.cell, { color: c.ink }]}>{cell}</Text>)}
                      </View>
                    ))}
                  </View>
                );
              }
            }
          })}
        </Card>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  input: { borderWidth: 1.5, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  h: { fontSize: 18, fontWeight: '700' },
  h2: { fontSize: 15, fontWeight: '700', marginTop: 4 },
  p: { fontSize: 15, lineHeight: 22 },
  fr: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 12, paddingVertical: 8, paddingHorizontal: 12 },
  w: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
  table: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 10, overflow: 'hidden' },
  row: { flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 8, gap: 6 },
  cell: { flex: 1, fontSize: 14 },
});
