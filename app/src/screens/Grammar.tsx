import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ALL_TOPICS, GRAMMAR } from '../data/grammar';
import { GRAMMAR_ART } from '../data/grammarArt';
import { grammarSpeech, learned, options, quizSentence, saveGrammarScore, type Block, type GrammarScores, type Question, type Topic } from '../grammar';
import { sayFrench } from '../speech';
import { shadow, useColors } from '../theme';
import { BackLink, Button, Card, Header, IconTile, SectionTitle } from '../ui';

// Self-check results stay on this device under their own key.
const KEY = 'bonjour-grammar-v1';

export function GrammarScreen({ active }: { active: boolean }) {
  const c = useColors();
  const [scores, setScores] = useState<GrammarScores>({});
  const [openId, setOpenId] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then((raw) => { if (raw) setScores(JSON.parse(raw) as GrammarScores); }).catch(() => {});
  }, []);
  const save = (id: string, right: number, total: number) => {
    setScores((old) => {
      const next = saveGrammarScore(old, id, right, total);
      if (next !== old) AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };
  // Each view is its own ScrollView, so opening a topic starts at its top.
  const open = (id: string | null) => setOpenId(id);

  const topic = openId ? ALL_TOPICS.find((t) => t.id === openId) : undefined;
  if (topic) {
    const i = ALL_TOPICS.indexOf(topic);
    const after = ALL_TOPICS[i + 1];
    return (
      <ScrollView contentContainerStyle={styles.wrap} key={topic.id}>
        <BackLink label="Грамматика" onPress={() => open(null)} />
        <TopicArt topic={topic} />
        <View>
          <Text style={[styles.title, { color: c.ink }]} accessibilityRole="header">{topic.title}</Text>
          <Text style={{ color: c.muted, fontSize: 15, marginTop: 2 }}>{topic.fr}</Text>
        </View>
        {topic.blocks.map((b, k) => <BlockView key={k} b={b} />)}
        <SectionTitle>Проверь себя</SectionTitle>
        <Quiz topic={topic} onDone={(right) => save(topic.id, right, topic.quiz.length)} />
        {after ? (
          <Pressable onPress={() => open(after.id)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
            <Card style={styles.next}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: c.muted, fontSize: 13, fontWeight: '600' }}>Следующая тема</Text>
                <Text style={{ color: c.ink, fontSize: 16, fontWeight: '700', marginTop: 2 }} numberOfLines={1}>{after.title}</Text>
              </View>
              <Ionicons name="arrow-forward" size={20} color={c.accent} />
            </Card>
          </Pressable>
        ) : null}
      </ScrollView>
    );
  }

  const done = ALL_TOPICS.filter((t) => learned(scores[t.id])).length;
  return (
    <ScrollView contentContainerStyle={styles.wrap} accessibilityElementsHidden={!active}>
      <Header title="Грамматика" subtitle={`${done} / ${ALL_TOPICS.length}`} />
      {GRAMMAR.map((s) => (
        <View key={s.title}>
          <SectionTitle>{s.title}</SectionTitle>
          <Card style={{ paddingVertical: 4 }}>
            {s.topics.map((t, k) => {
              const ok = learned(scores[t.id]);
              return (
                <Pressable key={t.id} onPress={() => open(t.id)} accessibilityRole="button" style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}>
                  <View style={[styles.row, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                    <IconTile icon={ok ? 'checkmark' : t.icon} size={36} tone={ok ? 'ok' : 'accent'} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={[styles.rowTitle, { color: c.ink }]} numberOfLines={1}>{t.title}</Text>
                      <Text style={{ color: c.muted, fontSize: 13, marginTop: 2 }} numberOfLines={1}>{t.fr}</Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color={c.muted} />
                  </View>
                </Pressable>
              );
            })}
          </Card>
        </View>
      ))}
    </ScrollView>
  );
}

/** The topic's picture, drawn for the app; topics without one show the topic icon on a pink card. */
function TopicArt({ topic }: { topic: Topic }) {
  const c = useColors();
  const art = GRAMMAR_ART[topic.id];
  // Explicit pixel sizes: older iPhone Safari ignores aspect-ratio and
  // percentage heights inside it, which left the picture blank or cropped.
  const [w, setW] = useState(0);
  if (art) {
    const h = Math.round(w / 2);
    return (
      <View style={[styles.artImage, { backgroundColor: c.soft, height: h || undefined, minHeight: h ? undefined : 160 }]} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {w > 0 && <Image source={art} style={{ width: w, height: h }} resizeMode="contain" accessibilityLabel={topic.title} />}
      </View>
    );
  }
  return (
    <View style={[styles.art, { backgroundColor: c.soft }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.artIcon, shadow, { backgroundColor: c.surface }]}>
        <Ionicons name={topic.icon} size={30} color={c.accent} />
      </View>
      <View style={[styles.artWord, shadow, { backgroundColor: c.surface }]}>
        <Text style={{ color: c.ink, fontSize: 20, fontWeight: '800', letterSpacing: -0.3 }} numberOfLines={1}>{topic.word}</Text>
      </View>
    </View>
  );
}

function BlockView({ b }: { b: Block }) {
  const c = useColors();
  switch (b.k) {
    case 'p':
      return <Text style={[styles.p, { color: c.ink }]}>{b.text}</Text>;
    case 'h':
      return <Text style={[styles.h, { color: c.ink }]} accessibilityRole="header">{b.text}</Text>;
    case 'rule':
      return (
        <View style={[styles.rule, { backgroundColor: c.surface, borderColor: c.line }]}>
          <View style={[styles.ruleBar, { backgroundColor: c.accent }]} />
          <Text style={[styles.p, { color: c.ink, flex: 1 }]}>{b.text}</Text>
        </View>
      );
    case 'tip':
      return (
        <View style={[styles.tip, { backgroundColor: c.chip }]}>
          <Ionicons name="information-circle-outline" size={18} color={c.muted} style={{ marginTop: 1 }} />
          <Text style={{ color: c.ink, fontSize: 14, lineHeight: 20, flex: 1 }}>{b.text}</Text>
        </View>
      );
    case 'ex':
      return (
        <Card style={{ paddingVertical: 4 }}>
          {b.items.map(([fr, ru], k) => (
            <Pressable key={k} onPress={() => sayFrench(grammarSpeech(fr))} accessibilityRole="button" accessibilityLabel={`${fr}. Произнести`}
              style={({ pressed }) => [styles.exRow, k > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }, { opacity: pressed ? 0.6 : 1 }]}>
              <View style={{ flex: 1, minWidth: 0 }}>
                <Text style={{ color: c.ink, fontSize: 16, fontWeight: '600' }}>{fr}</Text>
                {ru ? <Text style={{ color: c.muted, fontSize: 14, marginTop: 2 }}>{ru}</Text> : null}
              </View>
              <Ionicons name="volume-medium-outline" size={20} color={c.accent} />
            </Pressable>
          ))}
        </Card>
      );
    case 'list':
      return (
        <View style={[styles.list, b.cols && styles.listCols]}>
          {b.items.map(([main, note], k) => (
            <View key={k} style={[styles.li, b.cols && styles.liCol]}>
              <View style={[styles.bullet, { backgroundColor: c.accent }]} />
              <Text style={[styles.p, { color: c.ink, flex: 1 }]}>
                {main}{note ? <Text style={{ color: c.muted }}>{'  ·  '}{note}</Text> : null}
              </Text>
            </View>
          ))}
        </View>
      );
    case 'table':
      return <TableView head={b.head} rows={b.rows} />;
    case 'formula':
      return (
        <View style={styles.formula}>
          {b.parts.map((part, k) => {
            const result = part.startsWith('=');
            return (
              <View key={k} style={styles.formulaPart}>
                {k > 0 && !result ? <Text style={{ color: c.muted, fontSize: 18, fontWeight: '700' }}>+</Text> : null}
                <View style={[styles.formulaChip, { backgroundColor: result ? c.accent : c.soft }]}>
                  <Text style={{ color: result ? c.onAccent : c.accent, fontSize: 15, fontWeight: '700' }}>{part}</Text>
                </View>
              </View>
            );
          })}
        </View>
      );
    case 'timeline':
      return <Timeline marks={b.marks} />;
  }
}

function TableView({ head, rows }: { head?: string[]; rows: string[][] }) {
  const c = useColors();
  const cols = Math.max(head?.length ?? 0, ...rows.map((r) => r.length));
  const showHead = head && head.some((x) => x);
  const firstIsLabel = !!head && head[0] === '';
  // Each column is at least as wide as its longest word, so words never break; extra room goes to the longer columns.
  const all = [...(showHead ? [head!] : []), ...rows];
  const widths = Array.from({ length: cols }, (_, k) => {
    const texts = all.map((r) => r[k] ?? '');
    const word = Math.max(...texts.flatMap((t) => t.split(/[\s-]+/).map((w) => w.length)));
    const len = Math.max(...texts.map((t) => t.length));
    return { basis: Math.ceil(word * 8 + 22), grow: Math.max(1, Math.min(len, 24)) };
  });
  const [avail, setAvail] = useState(0);
  const need = widths.reduce((sum, x) => sum + x.basis, 0);
  const grow = widths.reduce((sum, x) => sum + x.grow, 0);
  const width = (k: number) => (avail > need ? widths[k].basis + ((avail - need) * widths[k].grow) / grow : widths[k].basis);
  const cell = (text: string, k: number, bold: boolean, muted: boolean) => (
    <View key={k} style={[styles.cell, { width: width(k) }]}>
      <Text style={{ color: muted ? c.muted : c.ink, fontSize: muted ? 13 : 15, fontWeight: bold ? '600' : '400' }}>{text}</Text>
    </View>
  );
  return (
    <View style={[styles.table, { backgroundColor: c.surface, borderColor: c.line }]} onLayout={(e) => setAvail(Math.floor(e.nativeEvent.layout.width - 2))}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <View style={{ opacity: avail ? 1 : 0 }}>
          {showHead ? (
            <View style={[styles.tr, { backgroundColor: c.chip }]}>{head!.map((x, k) => cell(x, k, true, true))}</View>
          ) : null}
          {rows.map((r, i) => (
            <View key={i} style={[styles.tr, (i > 0 || showHead) && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
              {r.map((x, k) => cell(x, k, false, k === 0 && firstIsLabel))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

/** A past → future arrow with "now" in the middle and the tenses as dots on it. One tense is named on the line; several are numbered with a key below. */
function Timeline({ marks }: { marks: { label: string; at: number; on?: boolean }[] }) {
  const c = useColors();
  const [w, setW] = useState(0);
  const sorted = [...marks].sort((a, b) => a.at - b.at);
  const single = sorted.length === 1;
  const LABEL = 140;
  const D = single ? 14 : 22;
  return (
    <View style={[styles.timeline, { backgroundColor: c.surface, borderColor: c.line }]} accessibilityLabel={`Шкала времени: ${sorted.map((m) => m.label).join(', ')}`}>
      <View style={{ height: 84, marginTop: single ? 0 : -24 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        <View style={[styles.axis, { backgroundColor: c.line }]} />
        <View style={[styles.arrowHead, { borderLeftColor: c.line }]} />
        <View style={[styles.now, { left: w / 2 - 1, backgroundColor: c.ink }]} />
        <Text style={[styles.nowLabel, { left: w / 2 - 40, color: c.ink }]}>сейчас</Text>
        {w > 0 ? sorted.map((m, k) => {
          const x = m.at * w;
          return (
            <View key={k} pointerEvents="none">
              {single ? (
                <Text numberOfLines={1} style={[styles.markLabel, { left: Math.min(Math.max(x - LABEL / 2, 0), w - LABEL), width: LABEL, color: c.accent }]}>{m.label}</Text>
              ) : null}
              <View style={[styles.dot, { left: x - D / 2, top: 42 - D / 2, width: D, height: D, borderRadius: D / 2, borderColor: m.on ? c.accent : c.muted, backgroundColor: m.on ? c.accent : c.surface }]}>
                {single ? null : <Text style={{ color: m.on ? c.onAccent : c.muted, fontSize: 11, fontWeight: '800' }}>{k + 1}</Text>}
              </View>
            </View>
          );
        }) : null}
      </View>
      {single ? null : (
        <View style={styles.key}>
          {sorted.map((m, k) => (
            <View key={k} style={styles.keyItem}>
              <View style={[styles.keyNum, { backgroundColor: m.on ? c.accent : c.chip }]}>
                <Text style={{ color: m.on ? c.onAccent : c.muted, fontSize: 11, fontWeight: '800' }}>{k + 1}</Text>
              </View>
              <Text style={{ color: m.on ? c.accent : c.ink, fontSize: 14, fontWeight: m.on ? '700' : '500' }}>{m.label}</Text>
            </View>
          ))}
        </View>
      )}
      <View style={styles.ends}>
        <Text style={{ color: c.muted, fontSize: 12 }}>прошлое</Text>
        <Text style={{ color: c.muted, fontSize: 12 }}>будущее</Text>
      </View>
    </View>
  );
}

/** The topic's questions, answered one tap each: green for right, red for wrong. */
function Quiz({ topic, onDone }: { topic: Topic; onDone: (right: number) => void }) {
  const c = useColors();
  const [picked, setPicked] = useState<Record<number, string>>({});
  const [round, setRound] = useState(0);
  const total = topic.quiz.length;
  const answered = Object.keys(picked).length;
  const right = topic.quiz.filter((q, i) => picked[i] === q.a).length;

  const pick = (i: number, q: Question, o: string) => {
    if (picked[i] !== undefined) return;
    const next = { ...picked, [i]: o };
    setPicked(next);
    // A right answer in a French sentence: say the whole sentence.
    const sentence = quizSentence(q);
    if (o === q.a && sentence) sayFrench(sentence);
    if (Object.keys(next).length === total) onDone(topic.quiz.filter((qq, k) => next[k] === qq.a).length);
  };

  return (
    <View style={{ gap: 12 }} key={round}>
      {topic.quiz.map((q, i) => {
        const mine = picked[i];
        const done = mine !== undefined;
        return (
          <Card key={i} style={{ gap: 10 }}>
            <Text style={{ color: c.muted, fontSize: 13, fontWeight: '700' }}>{i + 1} / {total}</Text>
            <Text style={{ color: c.ink, fontSize: 18, fontWeight: '700' }}>{q.q}</Text>
            <View style={styles.opts}>
              {options(q).map((o) => {
                const isRight = done && o === q.a;
                const isWrong = done && o === mine && mine !== q.a;
                return (
                  <Pressable key={o} onPress={() => pick(i, q, o)} disabled={done} accessibilityRole="button"
                    style={({ pressed }) => [styles.opt, {
                      backgroundColor: isRight ? c.okBg : isWrong ? c.dangerBg : pressed ? c.chip : c.surface,
                      borderColor: isRight ? c.ok : isWrong ? c.danger : c.line,
                    }]}>
                    <Text style={{ color: isRight ? c.ok : isWrong ? c.danger : c.ink, fontSize: 16, fontWeight: '600' }}>{o}</Text>
                    {isRight ? <Ionicons name="checkmark-circle" size={18} color={c.ok} /> : null}
                    {isWrong ? <Ionicons name="close-circle" size={18} color={c.danger} /> : null}
                  </Pressable>
                );
              })}
            </View>
            {done && q.hint ? (
              <Text style={{ color: c.ink, fontSize: 14, lineHeight: 20 }}>{q.hint}</Text>
            ) : null}
          </Card>
        );
      })}
      {answered === total ? (
        <View style={[styles.score, { backgroundColor: right / total >= 0.8 ? c.okBg : c.dangerBg }]}>
          <Ionicons name={right / total >= 0.8 ? 'trophy' : 'refresh'} size={22} color={right / total >= 0.8 ? c.ok : c.danger} />
          <Text style={{ color: right / total >= 0.8 ? c.ok : c.danger, fontSize: 18, fontWeight: '800', flex: 1 }}>{right} / {total}</Text>
          <Button title="Ещё раз" kind="ghost" icon="refresh" onPress={() => { setPicked({}); setRound(round + 1); }} style={{ minHeight: 40 }} />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, gap: 14, paddingBottom: 32 },
  title: { fontSize: 28, fontWeight: '800', letterSpacing: -0.5 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  rowTitle: { fontSize: 16, fontWeight: '600' },
  art: { height: 150, borderRadius: 24, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', gap: 12, marginTop: 4 },
  artImage: { width: '100%', borderRadius: 24, overflow: 'hidden', marginTop: 4 },
  artIcon: { width: 60, height: 60, borderRadius: 30, alignItems: 'center', justifyContent: 'center' },
  artWord: { borderRadius: 999, paddingHorizontal: 18, paddingVertical: 8, maxWidth: '86%' },
  p: { fontSize: 16, lineHeight: 23 },
  h: { fontSize: 19, fontWeight: '700', letterSpacing: -0.2, marginTop: 8 },
  rule: { flexDirection: 'row', gap: 12, borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, padding: 14, overflow: 'hidden' },
  ruleBar: { width: 4, borderRadius: 2 },
  tip: { flexDirection: 'row', gap: 8, borderRadius: 14, padding: 12 },
  exRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  table: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, overflow: 'hidden' },
  tr: { flexDirection: 'row' },
  cell: { paddingVertical: 9, paddingHorizontal: 10, justifyContent: 'center' },
  list: { gap: 6 },
  listCols: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 0 },
  liCol: { width: '50%' },
  li: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
  bullet: { width: 5, height: 5, borderRadius: 3, marginTop: 10 },
  formula: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  formulaPart: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  formulaChip: { borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8 },
  timeline: { borderRadius: 16, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 10 },
  axis: { position: 'absolute', left: 0, right: 6, top: 41, height: 2, borderRadius: 1 },
  arrowHead: { position: 'absolute', right: 0, top: 36, width: 0, height: 0, borderTopWidth: 6, borderBottomWidth: 6, borderLeftWidth: 9, borderTopColor: 'transparent', borderBottomColor: 'transparent' },
  now: { position: 'absolute', top: 28, width: 2, height: 28, borderRadius: 1 },
  nowLabel: { position: 'absolute', top: 60, width: 80, textAlign: 'center', fontSize: 11, fontWeight: '700' },
  dot: { position: 'absolute', borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  markLabel: { position: 'absolute', top: 6, textAlign: 'center', fontSize: 13, fontWeight: '800' },
  key: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4, marginBottom: 8 },
  keyItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  keyNum: { width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  ends: { flexDirection: 'row', justifyContent: 'space-between' },
  opts: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  opt: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, borderRadius: 14, borderWidth: 1.5, paddingHorizontal: 14, paddingVertical: 8 },
  score: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 },
  next: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 8 },
});
