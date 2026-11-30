import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Linking, Platform } from 'react-native';
import Purchases, { type CustomerInfo, type PurchasesPackage } from 'react-native-purchases';
import { useStore } from './store';

// Subscriptions go through the App Store / Google Play, managed with RevenueCat (see README).
// The 14-day free trial is an introductory offer on the store products; the app only shows it.
const KEY = Platform.select({ ios: process.env.EXPO_PUBLIC_RC_IOS_KEY, android: process.env.EXPO_PUBLIC_RC_ANDROID_KEY }) ?? '';
export const billingConfigured = !!KEY;
export const ENTITLEMENT = 'premium';
export const TRIAL_DAYS = 14;
const DEMO_KEY = 'bonjour-demo-trial';

export type Plan = {
  id: string;
  kind: 'annual' | 'monthly';
  price: string; // "29,99 €"
  perMonth: string | null; // for the annual plan
  trialDays: number;
  pkg: PurchasesPackage | null; // null in demo mode
};
export type Access = {
  premium: boolean;
  trial: boolean;
  until: number | null; // when the trial ends or the next renewal happens
  willRenew: boolean;
};
type Billing = {
  ready: boolean;
  demo: boolean; // no store keys yet: prices are examples and nothing is charged
  access: Access;
  plans: Plan[];
  buy: (p: Plan) => Promise<{ ok: boolean; error?: string }>;
  restore: () => Promise<{ ok: boolean; error?: string }>;
  manage: () => void;
};

const NONE: Access = { premium: false, trial: false, until: null, willRenew: false };
const DEMO_PLANS: Plan[] = [
  { id: 'annual', kind: 'annual', price: '29,99 €', perMonth: '2,50 €', trialDays: TRIAL_DAYS, pkg: null },
  { id: 'monthly', kind: 'monthly', price: '4,99 €', perMonth: null, trialDays: TRIAL_DAYS, pkg: null },
];

function toAccess(info: CustomerInfo): Access {
  const e = info.entitlements.active[ENTITLEMENT];
  if (!e) return NONE;
  return { premium: true, trial: e.periodType === 'TRIAL', until: e.expirationDateMillis, willRenew: e.willRenew };
}

function trialDays(pkg: PurchasesPackage): number {
  const intro = pkg.product.introPrice;
  if (!intro || intro.price > 0) return 0;
  const n = intro.periodNumberOfUnits;
  switch (intro.periodUnit) {
    case 'DAY': return n;
    case 'WEEK': return n * 7;
    case 'MONTH': return n * 30;
    case 'YEAR': return n * 365;
    default: return 0;
  }
}

const Ctx = createContext<Billing | null>(null);
let configured = false;

export function BillingProvider({ children }: { children: ReactNode }) {
  const { account } = useStore();
  const [ready, setReady] = useState(false);
  const [access, setAccess] = useState<Access>(NONE);
  const [plans, setPlans] = useState<Plan[]>(billingConfigured ? [] : DEMO_PLANS);

  // Demo mode: remember a pretend trial on the device so the flow can be tried end to end.
  useEffect(() => {
    if (billingConfigured) return;
    AsyncStorage.getItem(DEMO_KEY)
      .then((v) => {
        const start = Number(v);
        if (start) setAccess({ premium: true, trial: true, until: start + TRIAL_DAYS * 864e5, willRenew: true });
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);

  useEffect(() => {
    if (!billingConfigured) return;
    if (!configured) {
      Purchases.configure({ apiKey: KEY });
      configured = true;
    }
    const listener = (info: CustomerInfo) => setAccess(toAccess(info));
    Purchases.addCustomerInfoUpdateListener(listener);
    Purchases.getCustomerInfo().then(listener).catch(() => {}).finally(() => setReady(true));
    Purchases.getOfferings()
      .then((o) => {
        const list = (o.current?.availablePackages ?? [])
          .filter((p) => p.packageType === 'ANNUAL' || p.packageType === 'MONTHLY')
          .map<Plan>((p) => ({
            id: p.identifier,
            kind: p.packageType === 'ANNUAL' ? 'annual' : 'monthly',
            price: p.product.priceString,
            perMonth: p.packageType === 'ANNUAL' ? p.product.pricePerMonthString : null,
            trialDays: trialDays(p),
            pkg: p,
          }))
          .sort((a, b) => (a.kind === 'annual' ? -1 : 1) - (b.kind === 'annual' ? -1 : 1));
        setPlans(list);
      })
      .catch(() => {});
    return () => { Purchases.removeCustomerInfoUpdateListener(listener); };
  }, []);

  // Tie the subscription to the account, so it follows the person to their other devices.
  useEffect(() => {
    if (!billingConfigured || !configured) return;
    (account ? Purchases.logIn(account.id) : Purchases.isAnonymous().then((anon) => (anon ? null : Purchases.logOut())))
      .then((r) => { if (r && 'customerInfo' in r) setAccess(toAccess(r.customerInfo)); })
      .catch(() => {});
  }, [account]);

  const buy = useCallback(async (p: Plan) => {
    if (!p.pkg) {
      const now = Date.now();
      await AsyncStorage.setItem(DEMO_KEY, String(now)).catch(() => {});
      setAccess({ premium: true, trial: true, until: now + TRIAL_DAYS * 864e5, willRenew: true });
      return { ok: true };
    }
    try {
      const r = await Purchases.purchasePackage(p.pkg);
      const a = toAccess(r.customerInfo);
      setAccess(a);
      return a.premium ? { ok: true } : { ok: false, error: 'Покупка не завершилась. Попробуйте ещё раз.' };
    } catch (e) {
      const err = e as { userCancelled?: boolean; code?: string; message?: string };
      if (err.userCancelled || err.code === Purchases.PURCHASES_ERROR_CODE.PURCHASE_CANCELLED_ERROR) return { ok: false };
      if (err.code === Purchases.PURCHASES_ERROR_CODE.PAYMENT_PENDING_ERROR) return { ok: false, error: 'Оплата ждёт подтверждения. Доступ откроется, когда магазин её подтвердит.' };
      return { ok: false, error: 'Не получилось оформить подписку. ' + (err.message || '') };
    }
  }, []);

  const restore = useCallback(async () => {
    if (!billingConfigured) return { ok: access.premium, error: access.premium ? undefined : 'Покупок не найдено.' };
    try {
      const a = toAccess(await Purchases.restorePurchases());
      setAccess(a);
      return a.premium ? { ok: true } : { ok: false, error: 'Активной подписки на этом Apple ID / Google-аккаунте не найдено.' };
    } catch (e) {
      return { ok: false, error: 'Не получилось восстановить покупки. ' + ((e as Error).message || '') };
    }
  }, [access.premium]);

  const manage = useCallback(() => {
    Linking.openURL(Platform.OS === 'android' ? 'https://play.google.com/store/account/subscriptions' : 'https://apps.apple.com/account/subscriptions').catch(() => {});
  }, []);

  const value = useMemo<Billing>(() => ({ ready, demo: !billingConfigured, access, plans, buy, restore, manage }), [ready, access, plans, buy, restore, manage]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useBilling(): Billing {
  const b = useContext(Ctx);
  if (!b) throw new Error('useBilling outside BillingProvider');
  return b;
}

export function formatDate(ms: number | null): string {
  if (!ms) return '';
  const d = new Date(ms);
  const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  return `${d.getDate()} ${months[d.getMonth()]}`;
}
