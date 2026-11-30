import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

// Accounts and sync between devices (see ../supabase/schema.sql and README).
// EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_KEY (the publishable/anon key, safe to ship) come from .env.local.
const URL_ = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const KEY = process.env.EXPO_PUBLIC_SUPABASE_KEY ?? '';

export const supabase: SupabaseClient | null = URL_ && KEY
  ? createClient(URL_, KEY, {
      auth: {
        storage: Platform.OS === 'web' ? undefined : AsyncStorage,
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: false,
      },
    })
  : null;

export const accountsConfigured = !!supabase;

// Refresh the sign-in only while the app is open.
if (supabase && Platform.OS !== 'web') {
  AppState.addEventListener('change', (s) => {
    if (s === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/** Supabase error messages in Russian, for the cases people actually hit. */
export function authError(e: { message?: string; code?: string } | null | undefined): string {
  const m = (e?.message || '').toLowerCase();
  const code = e?.code || '';
  if (code === 'invalid_credentials' || m.includes('invalid login')) return 'Неверная почта или пароль.';
  if (code === 'user_already_exists' || m.includes('already registered')) return 'Аккаунт с этой почтой уже есть. Войдите.';
  if (code === 'email_not_confirmed' || m.includes('not confirmed')) return 'Подтвердите почту по ссылке из письма и войдите снова.';
  if (code === 'weak_password' || m.includes('password should')) return 'Пароль слишком простой: нужно хотя бы 6 символов.';
  if (code === 'validation_failed' || m.includes('invalid format') || m.includes('email address')) return 'Проверьте адрес почты.';
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || m.includes('rate limit')) return 'Слишком много попыток. Подождите несколько минут.';
  if (m.includes('network') || m.includes('fetch')) return 'Нет связи с сервером. Проверьте интернет.';
  return e?.message || 'Что-то пошло не так. Попробуйте ещё раз.';
}
