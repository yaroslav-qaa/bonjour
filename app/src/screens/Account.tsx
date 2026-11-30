import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { useStore } from '../store';
import { useColors } from '../theme';
import { Button } from '../ui';

/** Email and password form for creating an account or signing in. */
export function AccountForm({ start = 'signup', onDone }: { start?: 'signup' | 'signin'; onDone: () => void }) {
  const { signUp, signIn } = useStore();
  const c = useColors();
  const [mode, setMode] = useState(start);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [confirm, setConfirm] = useState(false);

  const valid = /^\S+@\S+\.\S+$/.test(email.trim()) && password.length >= 6;
  const submit = async () => {
    if (!valid || busy) return;
    setBusy(true);
    setError('');
    const r = await (mode === 'signup' ? signUp(email, password) : signIn(email, password));
    setBusy(false);
    if (r.ok) return onDone();
    if ('confirm' in r) { setConfirm(true); setMode('signin'); return; }
    setError(r.error);
  };

  const input = [styles.input, { color: c.ink, backgroundColor: c.surface, borderColor: c.line }];
  return (
    <View style={styles.wrap}>
      {confirm ? (
        <Text style={[styles.info, { color: c.ink, backgroundColor: c.chip }]}>
          Мы отправили письмо на {email.trim()}. Откройте ссылку из него, вернитесь сюда и войдите.
        </Text>
      ) : null}
      <TextInput
        style={input} value={email} onChangeText={setEmail} placeholder="Почта" placeholderTextColor={c.muted}
        autoCapitalize="none" autoCorrect={false} keyboardType="email-address" autoComplete="email" textContentType="emailAddress"
        accessibilityLabel="Почта" returnKeyType="next"
      />
      <TextInput
        style={input} value={password} onChangeText={setPassword} placeholder="Пароль (не меньше 6 символов)" placeholderTextColor={c.muted}
        secureTextEntry autoCapitalize="none" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
        textContentType={mode === 'signup' ? 'newPassword' : 'password'} accessibilityLabel="Пароль"
        returnKeyType="go" onSubmitEditing={submit}
      />
      {error ? <Text style={{ color: c.noFg, fontSize: 14 }}>{error}</Text> : null}
      {busy ? (
        <View style={[styles.busy, { backgroundColor: c.accent }]}><ActivityIndicator color={c.onAccent} /></View>
      ) : (
        <Button title={mode === 'signup' ? 'Создать аккаунт' : 'Войти'} onPress={submit} disabled={!valid} />
      )}
      <Pressable accessibilityRole="button" hitSlop={8} onPress={() => { setMode(mode === 'signup' ? 'signin' : 'signup'); setError(''); }}>
        <Text style={[styles.switch, { color: c.accent }]}>
          {mode === 'signup' ? 'Уже есть аккаунт? Войти' : 'Нет аккаунта? Создать'}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 10 },
  input: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 13, fontSize: 16 },
  info: { borderRadius: 14, padding: 12, fontSize: 14, overflow: 'hidden' },
  busy: { borderRadius: 14, paddingVertical: 14, alignItems: 'center' },
  switch: { textAlign: 'center', fontWeight: '600', fontSize: 15, paddingVertical: 6 },
});

/** Sign-in screen opened from Progress. */
export function AccountScreen({ onBack }: { onBack: () => void }) {
  const c = useColors();
  return (
    <ScrollView contentContainerStyle={screen.wrap} keyboardShouldPersistTaps="handled">
      <Pressable onPress={onBack} accessibilityRole="button" style={screen.back} hitSlop={8}>
        <Ionicons name="chevron-back" size={20} color={c.accent} />
        <Text style={{ color: c.accent, fontWeight: '600', fontSize: 16 }}>Прогресс</Text>
      </Pressable>
      <Text style={[screen.h1, { color: c.ink }]}>Аккаунт</Text>
      <Text style={{ color: c.muted, fontSize: 15 }}>
        С аккаунтом план и выученные слова хранятся в облаке и появляются на всех ваших устройствах. То, что уже выучено на этом телефоне, сохранится.
      </Text>
      <AccountForm onDone={onBack} />
    </ScrollView>
  );
}

const screen = StyleSheet.create({
  wrap: { padding: 16, gap: 12 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 2, alignSelf: 'flex-start' },
  h1: { fontSize: 26, fontWeight: '700' },
});
