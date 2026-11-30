import Ionicons from '@expo/vector-icons/Ionicons';
import { tell } from '../dialog';
import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';
import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { importConfigured, makeCards, wakeUp, type UploadFile } from '../importApi';
import { cleanImported, plural, type Card } from '../logic';
import { useStore } from '../store';
import { shadow, useColors } from '../theme';
import { BackLink, Button, IconTile, SectionTitle } from '../ui';

const MAX_FILES = 10;
const MAX_SIDE = 1600; // Claude reads images at about this size anyway; smaller uploads are faster and always fit the limits.

/** A photo as a JPEG no larger than MAX_SIDE on its long edge. */
async function shrinkPhoto(a: { uri: string; width: number; height: number; fileName?: string | null }, i: number): Promise<UploadFile> {
  const long = Math.max(a.width, a.height);
  const resize = long > MAX_SIDE ? [{ resize: a.width >= a.height ? { width: MAX_SIDE } : { height: MAX_SIDE } }] : [];
  const out = await manipulateAsync(a.uri, resize, { compress: 0.75, format: SaveFormat.JPEG, base64: true });
  return { name: a.fileName ?? 'photo-' + (i + 1) + '.jpg', mediaType: 'image/jpeg', data: out.base64 ?? '', preview: out.uri };
}

/** File contents as base64. On phones through expo-file-system; in the web preview through the browser. */
async function readBase64(uri: string): Promise<string> {
  if (uri.startsWith('data:')) return uri.slice(uri.indexOf(',') + 1);
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).slice(String(r.result).indexOf(',') + 1));
      r.onerror = () => reject(r.error);
      r.readAsDataURL(blob);
    });
  }
  return new File(uri).base64();
}

export function ImportScreen({ onBack, onSaved }: { onBack: () => void; onSaved: () => void }) {
  const { allCards, addSet } = useStore();
  const c = useColors();
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [cards, setCards] = useState<Card[] | null>(null);

  useEffect(wakeUp, []);

  const add = (more: UploadFile[]) => setFiles((f) => [...f, ...more].slice(0, MAX_FILES));

  const addPhotos = async (assets: ImagePicker.ImagePickerAsset[]) => {
    try {
      add(await Promise.all(assets.map(shrinkPhoto)));
    } catch {
      setError('Не удалось подготовить фото.');
    }
  };

  const fromCamera = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) { tell('Нет доступа к камере', 'Разрешите камеру для Bonjour в настройках телефона.'); return; }
    const r = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 });
    if (!r.canceled) addPhotos(r.assets);
  };
  const fromPhotos = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsMultipleSelection: true, selectionLimit: MAX_FILES });
    if (!r.canceled) addPhotos(r.assets);
  };
  const fromFiles = async () => {
    const r = await DocumentPicker.getDocumentAsync({ type: ['application/pdf', 'text/plain', 'image/jpeg', 'image/png', 'image/webp'], multiple: true, copyToCacheDirectory: true });
    if (r.canceled) return;
    try {
      const picked = await Promise.all(r.assets.map(async (a, i): Promise<UploadFile> => {
        if (a.mimeType?.startsWith('image/') && Platform.OS !== 'web') {
          const size = await new Promise<{ width: number; height: number }>((ok, fail) => Image.getSize(a.uri, (width, height) => ok({ width, height }), fail));
          return { ...(await shrinkPhoto({ uri: a.uri, ...size, fileName: a.name }, i)), name: a.name };
        }
        return {
          name: a.name,
          mediaType: a.mimeType ?? (a.name.toLowerCase().endsWith('.pdf') ? 'application/pdf' : 'text/plain'),
          data: await readBase64(a.uri),
          preview: a.mimeType?.startsWith('image/') ? a.uri : undefined,
        };
      }));
      add(picked);
    } catch {
      setError('Не удалось прочитать файл.');
    }
  };

  const run = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await makeCards(files);
      const clean = cleanImported(r.cards);
      if (!clean.length) { setError('Не нашёл французских слов. Попробуйте фото почётче или другой файл.'); return; }
      setTitle(r.title);
      setCards(clean);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Что-то пошло не так.');
    } finally {
      setBusy(false);
    }
  };

  const save = () => {
    if (!cards?.length) return;
    // Words that are also in other sets share their progress (same French + Russian).
    const known = cards.length - cleanImported(cards, allCards).length;
    addSet(title, cards);
    tell('Набор сохранён', plural(cards.length, 'слово', 'слова', 'слов') + ' в наборе «' + (title.trim() || 'Мой набор') + '».' +
      (known ? ' ' + plural(known, 'слово уже было', 'слова уже были', 'слов уже были') + ' в других наборах, прогресс по ним общий.' : ''));
    onSaved();
  };

  return (
    <ScrollView contentContainerStyle={styles.wrap} keyboardShouldPersistTaps="handled">
      <BackLink label="Наборы" onPress={onBack} />
      <Text style={[styles.h1, { color: c.ink }]} accessibilityRole="header">Слова из фото или документа</Text>

      {!cards ? (
        <>
          <Text style={{ color: c.muted, fontSize: 15 }}>
            Сфотографируйте страницу учебника, список слов или выберите PDF / текстовый файл. Я найду французские слова и сделаю карточки с переводом и произношением.
          </Text>
          {!importConfigured ? (
            <Text style={[styles.err, { backgroundColor: c.dangerBg, color: c.danger }]}>
              Сервис импорта ещё не подключён: в сборке не задан адрес EXPO_PUBLIC_IMPORT_URL.
            </Text>
          ) : null}
          <View style={styles.pickers}>
            <Picker icon="camera-outline" label="Камера" onPress={fromCamera} />
            <Picker icon="image-outline" label="Фото" onPress={fromPhotos} />
            <Picker icon="document-text-outline" label="Файл" onPress={fromFiles} />
          </View>

          {files.length ? (
            <>
              <SectionTitle>Выбрано: {files.length}</SectionTitle>
              <View style={[styles.group, { backgroundColor: c.surface, borderColor: c.line }]}>
                {files.map((f, i) => (
                  <View key={i} style={[styles.file, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                    {f.preview ? <Image source={{ uri: f.preview }} style={styles.thumb} /> : <Ionicons name="document-text-outline" size={28} color={c.muted} />}
                    <Text style={{ color: c.ink, flex: 1 }} numberOfLines={1}>{f.name}</Text>
                    <Pressable onPress={() => setFiles(files.filter((_, j) => j !== i))} accessibilityLabel={'Убрать ' + f.name} hitSlop={8}>
                      <Ionicons name="close-circle" size={22} color={c.muted} />
                    </Pressable>
                  </View>
                ))}
              </View>
              <Button title={busy ? 'Читаю…' : 'Сделать карточки'} onPress={run} disabled={busy || !importConfigured} style={{ marginTop: 14 }} />
              {busy ? (
                <View style={styles.busy}>
                  <ActivityIndicator color={c.accent} />
                  <Text style={{ color: c.muted }}>Обычно это 20–60 секунд. После долгого перерыва сервис просыпается ещё около минуты.</Text>
                </View>
              ) : null}
            </>
          ) : null}
          {error ? <Text style={[styles.err, { backgroundColor: c.dangerBg, color: c.danger }]}>{error}</Text> : null}
        </>
      ) : (
        <>
          <Text style={{ color: c.muted, fontSize: 15 }}>
            Нашёл {plural(cards.length, 'слово', 'слова', 'слов')}. Уберите лишнее и сохраните набор.
          </Text>
          <SectionTitle>Название набора</SectionTitle>
          <TextInput value={title} onChangeText={setTitle} placeholder="Мой набор" placeholderTextColor={c.muted}
            style={[styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: c.line }]} />
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
            <Button title="Сохранить набор" onPress={save} disabled={!cards.length} style={{ flex: 1 }} />
            <Button title="Заново" kind="ghost" onPress={() => { setCards(null); setFiles([]); }} />
          </View>
          <SectionTitle>Слова</SectionTitle>
          <View style={[styles.group, { backgroundColor: c.surface, borderColor: c.line }]}>
            {cards.map((x, i) => (
              <View key={i} style={[styles.file, i > 0 && { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.line }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ color: c.ink, fontWeight: '700', fontSize: 16 }}>{x.fr}</Text>
                  <Text style={{ color: c.ink }}>{x.ru}</Text>
                  {x.say || x.note ? <Text style={{ color: c.muted, fontSize: 13 }}>{[x.say, x.note].filter(Boolean).join(' ')}</Text> : null}
                </View>
                <Pressable onPress={() => setCards(cards.filter((_, j) => j !== i))} accessibilityLabel={'Убрать ' + x.fr} hitSlop={8}>
                  <Ionicons name="close-circle" size={22} color={c.muted} />
                </Pressable>
              </View>
            ))}
          </View>
        </>
      )}
    </ScrollView>
  );
}

function Picker({ icon, label, onPress }: { icon: 'camera-outline' | 'image-outline' | 'document-text-outline'; label: string; onPress: () => void }) {
  const c = useColors();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.picker, shadow, { backgroundColor: c.surface, borderColor: c.line, opacity: pressed ? 0.7 : 1 }]}>
      <IconTile icon={icon} size={48} />
      <Text style={{ color: c.ink, fontWeight: '700', fontSize: 15 }}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: { padding: 16, paddingBottom: 40, gap: 8 },
  h1: { fontSize: 30, fontWeight: '800', letterSpacing: -0.6, marginBottom: 2 },
  pickers: { flexDirection: 'row', gap: 10, marginTop: 14 },
  picker: { flex: 1, alignItems: 'center', gap: 8, paddingVertical: 18, borderRadius: 18, borderWidth: StyleSheet.hairlineWidth },
  group: { borderRadius: 18, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: 14 },
  file: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12 },
  thumb: { width: 44, height: 44, borderRadius: 10 },
  busy: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  err: { borderRadius: 14, padding: 14, marginTop: 12, fontSize: 14, overflow: 'hidden' },
  input: { borderWidth: StyleSheet.hairlineWidth, borderRadius: 14, paddingHorizontal: 16, paddingVertical: 13, fontSize: 16 },
});
