import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { keyOf, plural } from '../logic';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { useColors } from '../theme';
import { Header } from '../ui';

export function DictionaryScreen() {
  const { allCards } = useStore();
  const c = useColors();
  const [q, setQ] = useState('');

  const items = useMemo(() => {
    const s = q.trim().toLowerCase();
    const seen = new Set<string>();
    return allCards.filter((x) => {
      if (seen.has(keyOf(x))) return false;
      seen.add(keyOf(x));
      return !s || (x.fr + ' ' + x.ru + ' ' + (x.say ?? '')).toLowerCase().includes(s);
    });
  }, [allCards, q]);

  return (
    <View style={styles.wrap}>
      <Header title="Словарь" subtitle={q.trim() ? 'Найдено: ' + items.length : plural(items.length, 'слово', 'слова', 'слов') + ' во всех наборах'} />
      <View style={[styles.searchBox, { backgroundColor: c.surface, borderColor: c.line }]}>
        <Ionicons name="search" size={18} color={c.muted} />
        <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Поиск по-французски или по-русски"
        placeholderTextColor={c.muted}
        autoCorrect={false}
        clearButtonMode="while-editing"
        accessibilityLabel="Поиск слова"
        style={[styles.search, { color: c.ink }]}
      />
      </View>
      <FlatList
        data={items}
        keyExtractor={(x) => x.set + '|' + keyOf(x)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.list, { backgroundColor: c.surface, borderColor: c.line }]}
        initialNumToRender={20}
        ListEmptyComponent={<Text style={[styles.empty, { color: c.muted }]}>Ничего не найдено</Text>}
        renderItem={({ item, index }) => (
          <View style={[styles.item, index > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.fr, { color: c.ink }]}>{item.fr}</Text>
              <Text style={{ color: c.ink, fontWeight: '500' }}>{item.ru}</Text>
              {item.say || item.note ? <Text style={{ color: c.muted, fontSize: 13 }}>{[item.say, item.note].filter(Boolean).join(' ')}</Text> : null}
            </View>
            <Pressable onPress={() => sayFrench(item.fr)} accessibilityLabel={'Произнести ' + item.fr} hitSlop={8} style={[styles.speak, { backgroundColor: c.soft }]}>
              <Ionicons name="volume-high" size={20} color={c.accent} />
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 16, gap: 12 },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, paddingHorizontal: 14 },
  search: { flex: 1, minWidth: 0, paddingVertical: 13, fontSize: 16 },
  list: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14, marginBottom: 24, overflow: 'hidden' },
  item: { paddingVertical: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  fr: { fontSize: 17, fontWeight: '700' },
  speak: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  empty: { textAlign: 'center', padding: 24 },
});
