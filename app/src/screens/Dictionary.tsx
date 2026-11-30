import Ionicons from '@expo/vector-icons/Ionicons';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { keyOf } from '../logic';
import { sayFrench } from '../speech';
import { useStore } from '../store';
import { useColors } from '../theme';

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
      <TextInput
        value={q}
        onChangeText={setQ}
        placeholder="Поиск по-французски или по-русски"
        placeholderTextColor={c.muted}
        autoCorrect={false}
        clearButtonMode="while-editing"
        accessibilityLabel="Поиск слова"
        style={[styles.search, { color: c.ink, backgroundColor: c.surface, borderColor: c.line }]}
      />
      <FlatList
        data={items}
        keyExtractor={(x) => x.set + '|' + keyOf(x)}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ gap: 6, paddingBottom: 24 }}
        initialNumToRender={20}
        ListEmptyComponent={<Text style={[styles.empty, { color: c.muted }]}>Ничего не найдено</Text>}
        renderItem={({ item }) => (
          <View style={[styles.item, { backgroundColor: c.surface }]}>
            <View style={{ flex: 1 }}>
              <Text style={[styles.fr, { color: c.ink }]}>{item.fr}</Text>
              <Text style={{ color: c.ink, fontWeight: '500' }}>{item.ru}</Text>
              {item.say || item.note ? <Text style={{ color: c.muted, fontSize: 13 }}>{[item.say, item.note].filter(Boolean).join(' ')}</Text> : null}
            </View>
            <Pressable onPress={() => sayFrench(item.fr)} accessibilityLabel={'Произнести ' + item.fr} hitSlop={8} style={{ padding: 6 }}>
              <Ionicons name="volume-high-outline" size={22} color={c.muted} />
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, paddingHorizontal: 16, paddingTop: 8, gap: 10 },
  search: { borderWidth: 1, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 16 },
  item: { borderRadius: 12, paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 8 },
  fr: { fontSize: 17, fontWeight: '700' },
  empty: { textAlign: 'center', padding: 24 },
});
