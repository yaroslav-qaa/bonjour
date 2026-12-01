import Ionicons from '@expo/vector-icons/Ionicons';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { checkWriting, shuffle, writeItems, type StudyCard, type WriteResult } from '../logic';
import { sayFrench, sayRussian } from '../speech';
import { fetched, fetchVoices, voiceKey } from '../voices';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { Button, Header, Segmented } from '../ui';

type Item = { fr: string; ru: string; card: StudyCard };
type Mode = 'translate' | 'dictation';
type Lang = 'fr' | 'ru'; // dictation: hear the word in French or in Russian, always type French
const ROUND = 10; // words per round; then the results screen
type Answer = { item: Item; ok: boolean; typed: string; shown: boolean };
const ACCENTS = ['é', 'è', 'ê', 'à', 'â', 'ç', 'ù', 'û', 'î', 'ï', 'ô', 'ë', 'œ', "'"];

export function WriteScreen() {
  const { enabledCards } = useStore();
  const c = useColors();
  const [mode, setMode] = useState<Mode>('translate');
  const dictation = mode === 'dictation';
  const [lang, setLang] = useState<Lang>('fr');
  const queue = useRef<Item[]>([]);
  const [item, setItem] = useState<Item | null>(null);
  const [text, setText] = useState('');
  const [sel, setSel] = useState({ start: 0, end: 0 });
  const [result, setResult] = useState<WriteResult | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [log, setLog] = useState<Answer[]>([]); // this round
  const [summary, setSummary] = useState(false);
  const [shown, setShown] = useState(false); // the answer was revealed, not typed
  const input = useRef<ComponentRef<typeof TextInput>>(null);

  // Dictation: the word is only heard, so skip prompts that are two words at once ("A / B").
  const say = (it: Item, l: Lang = lang, slow = false) => (l === 'ru' ? sayRussian(it.ru, slow) : sayFrench(it.fr, slow));
  const next = (m: Mode = mode, l: Lang = lang) => {
    const fill = () => shuffle(writeItems(enabledCards)).filter((x) => m === 'translate' || !x.fr.includes('/'));
    if (!queue.current.length) queue.current = fill();
    setSummary(false);
    setShown(false);
    const it = queue.current.shift() ?? null;
    setItem(it);
    setText('');
    setSel({ start: 0, end: 0 });
    setResult(null);
    if (!it || m !== 'dictation') return;
    if (l === 'fr') { sayFrench(it.fr); return; } // called from a tap, so browsers allow the sound
    // Russian audio comes from the server: fetch this one and the next few, play at once when it is already here.
    const ahead = fetchVoices([it.ru, ...queue.current.slice(0, 20).map((x) => x.ru)], 'ru');
    if (fetched.has(voiceKey(it.ru, 'ru'))) sayRussian(it.ru);
    else ahead.then(() => sayRussian(it.ru));
  };
  const switchLang = (l: Lang) => {
    if (l === lang) return;
    setLang(l);
    setScore({ right: 0, total: 0 });
    setLog([]);
    next(mode, l);
  };
  const switchMode = (m: Mode) => {
    if (m === mode) return;
    setMode(m);
    queue.current = [];
    setScore({ right: 0, total: 0 });
    setLog([]);
    next(m, lang);
  };

  // New queue when the chosen sets change.
  useEffect(() => {
    queue.current = [];
    next();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabledCards]);

  const check = () => {
    if (!item) return;
    if (result) {
      if (log.length >= ROUND) { setSummary(true); return; }
      next(); input.current?.focus(); return;
    }
    if (!text.trim()) { input.current?.focus(); return; }
    const r = checkWriting(item.fr, text);
    setResult(r);
    setScore((s) => ({ right: s.right + (r === 'wrong' ? 0 : 1), total: s.total + 1 }));
    setLog((l) => [...l, { item, ok: r !== 'wrong', typed: text.trim(), shown: false }]);
  };
  // "Показать ответ": counts as a miss, so the word comes back in "Повторить ошибки".
  const reveal = () => {
    if (!item || result) return;
    setShown(true);
    setResult('wrong');
    setScore((s) => ({ right: s.right, total: s.total + 1 }));
    setLog((l) => [...l, { item, ok: false, typed: text.trim(), shown: true }]);
  };
  const newRound = (retry: boolean) => {
    const missed = log.filter((a) => !a.ok).map((a) => a.item);
    if (retry && missed.length) queue.current = shuffle(missed).concat(queue.current);
    setLog([]);
    setScore({ right: 0, total: 0 });
    next();
  };

  const insert = (ch: string) => {
    if (result) return;
    const v = text.slice(0, sel.start) + ch + text.slice(sel.end);
    setText(v);
    const p = sel.start + ch.length;
    setSel({ start: p, end: p });
    input.current?.focus();
  };

  const ok = result === 'exact' || result === 'accents';
  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <Header title="Письмо" subtitle={score.total ? `${score.right} / ${score.total}` : undefined}
        right={summary ? undefined : (
          <View style={styles.headBtns}>
            {log.length ? <Button title="Итоги" kind="text" icon="podium-outline" onPress={() => setSummary(true)} /> : null}
            <Button title="Пропустить" kind="text" icon="play-skip-forward-outline" onPress={() => next()} />
          </View>
        )} />
      <Segmented options={[{ value: 'translate', label: 'Перевод' }, { value: 'dictation', label: 'Диктант' }]} value={mode} onChange={switchMode} />
      {dictation ? (
        <Segmented options={[{ value: 'fr', label: 'На французском' }, { value: 'ru', label: 'На русском' }]} value={lang} onChange={switchLang} />
      ) : null}
      {summary ? (
        <Results log={log} onMore={() => newRound(false)} onRetry={() => newRound(true)} onBack={() => setSummary(false)} />
      ) : (<>
      <View style={[styles.card, shadow, { backgroundColor: c.surface, borderColor: c.line }]}>
        {dictation && item ? (
          <View style={styles.listen}>
            <Pressable onPress={() => say(item)} accessibilityRole="button" accessibilityLabel="Послушать"
              style={({ pressed }) => [styles.play, { backgroundColor: c.accent, opacity: pressed ? 0.8 : 1 }]}>
              <Ionicons name="volume-high" size={34} color={c.onAccent} />
            </Pressable>
            <Pressable onPress={() => say(item, lang, true)} accessibilityRole="button" accessibilityLabel="Медленно" hitSlop={8}
              style={({ pressed }) => [styles.slow, { backgroundColor: c.soft, opacity: pressed ? 0.7 : 1 }]}>
              <Ionicons name="hourglass-outline" size={16} color={c.accent} />
              <Text style={{ color: c.accent, fontWeight: '700', fontSize: 14 }}>Медленно</Text>
            </Pressable>
          </View>
        ) : (
          <Text style={[styles.word, { color: c.ink }]}>{item ? item.ru : '—'}</Text>
        )}
      </View>
      <View style={styles.form}>
        <TextInput
          ref={input}
          value={text}
          onChangeText={setText}
          selection={sel}
          onSelectionChange={(e) => setSel(e.nativeEvent.selection)}
          editable={!result}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          placeholder={dictation && lang === 'fr' ? 'Что вы слышите' : 'По-французски'}
          placeholderTextColor={c.muted}
          returnKeyType="done"
          onSubmitEditing={check}
          submitBehavior="submit"
          accessibilityLabel="Ответ по-французски"
          style={[styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: result ? (ok ? c.accent : c.danger) : c.line }]}
        />
        <Button title={result ? (log.length >= ROUND ? 'Итоги' : 'Дальше') : 'Проверить'} onPress={check} disabled={!item} style={{ paddingHorizontal: 18 }} />
      </View>
      {result ? null : (
        <Button title="Показать ответ" kind="text" icon="eye-outline" onPress={reveal} disabled={!item} style={{ alignSelf: 'center' }} />
      )}
      {result ? null : <View style={styles.accents}>
        {ACCENTS.map((ch) => (
          <Pressable key={ch} onPress={() => insert(ch)} style={({ pressed }) => [styles.acc, { backgroundColor: pressed ? c.soft : c.surface, borderColor: c.line }]} accessibilityLabel={'Вставить ' + ch}>
            <Text style={{ color: c.ink, fontSize: 18 }}>{ch}</Text>
          </Pressable>
        ))}
      </View>}
      {result && item ? (
        <View style={[styles.res, { backgroundColor: ok ? c.soft : c.dangerBg }]}>
          <View style={styles.resRow}>
            <Ionicons name={shown ? 'eye' : ok ? 'checkmark-circle' : 'close-circle'} size={22} color={ok ? c.accent : c.danger} />
            <Text style={{ color: ok ? c.accent : c.danger, fontSize: 16, fontWeight: '700', flex: 1 }}>
              {shown ? 'Ответ' : result === 'exact' ? 'Верно' : result === 'accents' ? 'Верно, но с акцентами' : 'Неправильно'}
            </Text>
          </View>
          <View style={styles.resRow}>
            <Text style={{ color: c.ink, fontSize: 22, fontWeight: '800', flex: 1 }}>{item.fr}</Text>
            <Pressable onPress={() => sayFrench(item.fr)} accessibilityLabel="Произнести" hitSlop={8} style={[styles.speak, { backgroundColor: c.surface }]}>
              <Ionicons name="volume-high" size={20} color={c.accent} />
            </Pressable>
          </View>
          {dictation ? <Text style={{ color: c.ink, fontWeight: '600' }}>{item.ru}</Text> : null}
          {item.card.say ? <Text style={{ color: c.ink }}>{item.card.say}{item.card.note ? ' ' + item.card.note : ''}</Text> : null}
          {!ok && text.trim() ? <Text style={{ color: c.muted, textDecorationLine: 'line-through' }}>{text}</Text> : null}
        </View>
      ) : null}
      </>)}
    </ScrollView>
  );
}

/** End of a round: score, then the missed words with the right spelling and what was typed. */
function Results({ log, onMore, onRetry, onBack }: { log: Answer[]; onMore: () => void; onRetry: () => void; onBack: () => void }) {
  const c = useColors();
  const right = log.filter((a) => a.ok).length;
  const missed = log.filter((a) => !a.ok);
  const done = log.length >= ROUND;
  return (
    <View style={{ gap: 14 }}>
      <View style={[styles.card, shadow, { backgroundColor: c.surface, borderColor: c.line, paddingVertical: 28, gap: 6 }]}>
        <Text style={{ color: c.accent, fontSize: 48, fontWeight: '800', letterSpacing: -1 }}>{right} / {log.length}</Text>
        <Text style={{ color: c.muted, fontSize: 16 }}>{missed.length ? 'Ошибки ниже' : 'Без ошибок'}</Text>
      </View>
      {missed.length ? (
        <View style={[styles.list, shadow, { backgroundColor: c.surface, borderColor: c.line }]}>
          {missed.map((a, i) => (
            <View key={i} style={[styles.miss, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
              <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                <Text style={{ color: c.ink, fontSize: 17, fontWeight: '700' }}>{a.item.fr}</Text>
                <Text style={{ color: c.muted, fontSize: 14 }}>{a.item.ru}</Text>
                {a.typed ? <Text style={{ color: c.danger, fontSize: 14, textDecorationLine: 'line-through' }}>{a.typed}</Text>
                  : <Text style={{ color: c.muted, fontSize: 13 }}>{a.shown ? 'Ответ показан' : ''}</Text>}
              </View>
              <Pressable onPress={() => sayFrench(a.item.fr)} accessibilityLabel={'Произнести ' + a.item.fr} hitSlop={8} style={[styles.speak, { backgroundColor: c.soft }]}>
                <Ionicons name="volume-high" size={18} color={c.accent} />
              </Pressable>
            </View>
          ))}
        </View>
      ) : null}
      {missed.length ? <Button title="Повторить ошибки" icon="refresh" onPress={onRetry} /> : null}
      <Button title={'Ещё ' + ROUND} kind={missed.length ? 'ghost' : 'primary'} icon="arrow-forward" onPress={onMore} />
      {!done ? <Button title="Продолжить" kind="text" onPress={onBack} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: 16, gap: 14, paddingBottom: 32 },
  card: { borderRadius: 24, borderWidth: StyleSheet.hairlineWidth, paddingTop: 40, paddingBottom: 40, paddingHorizontal: 20, alignItems: 'center' },
  word: { fontSize: 32, fontWeight: '800', textAlign: 'center', letterSpacing: -0.5 },
  listen: { alignItems: 'center', gap: 14 },
  play: { width: 84, height: 84, borderRadius: 42, alignItems: 'center', justifyContent: 'center' },
  slow: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  form: { flexDirection: 'row', gap: 8 },
  input: { flex: 1, minWidth: 0, borderWidth: 1.5, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 18 },
  accents: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  acc: { minWidth: 44, height: 44, borderRadius: 12, borderWidth: StyleSheet.hairlineWidth, alignItems: 'center', justifyContent: 'center' },
  res: { borderRadius: 18, padding: 16, gap: 6 },
  resRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  speak: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  headBtns: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  list: { borderRadius: 20, borderWidth: StyleSheet.hairlineWidth, paddingVertical: 2 },
  miss: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 16 },
});
