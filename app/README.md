# Bonjour: native app (iOS and Android)

French flashcards for Russian speakers, built with Expo (SDK 58) and React Native. It's a port of the web app in the repository root, with these additions:

- **A personal plan on first launch.** A few questions (name, level, why you're learning, minutes a day, reminder times) decide which sets are on, the daily goal, the reminders and which topics come first. "Составить план заново" in Progress asks them again.
- **Subscription with a 14-day free trial.** After the plan comes a subscription screen: yearly or monthly, 14 days free, through the App Store / Google Play (RevenueCat). Progress shows the status, "Восстановить покупки" and "Управлять подпиской". Two days before the trial ends, the phone shows a reminder.
- **Accounts and sync.** Sign up with email and password. Progress, the plan and your own sets are kept in the cloud (Supabase) and merged across devices. Without an account everything still works on one device. Signing out keeps the progress on the phone; "Удалить аккаунт" deletes the cloud copy, as the App Store requires.
- **47 preset sets.** The 42 sets from the web app now have names, topics and levels (A1/A2), and there are 5 new ones: café and restaurant, transport, colors, animals and nature, feelings. You can switch each set, or a whole topic, on and off.
- **Your own sets from a photo or document.** Take a photo with the camera, pick photos, or pick a PDF or text file. The import service (`../server`) finds the French words and returns cards with translation, pronunciation and a note. You review them and save them as a set.
- **Pronunciation.** 🔊 reads the French aloud with the phone's French voice.
- **Reminders on the phone.** Daily local notifications at times you choose, with today's progress in the text. They need no server or push keys. Once today's goal is met, the remaining reminders for that day are skipped.
- **Swipe to answer.** Swipe right for "Знаю", left for "Не знаю"; tap to flip.
- **First-time tips.** Each screen explains itself the first time it opens ("Показать подсказки заново" in Sets brings them back).
- **Spaced repetition.** A word counts as learned after 3 "Знаю". It then comes back for review after 2, 6, 14 and 30 days.

Progress is stored on the device (AsyncStorage) and, when signed in, synced to Supabase: on sign-in, a few seconds after each change, and when the app comes back to the front. Each answer keeps its time, so the newer answer for a word wins; settings from the device that changed them last win.

## Run it on your phone

```bash
cd app
npm install
cp .env.example .env.local   # fill in the import service address and token
npx expo start
```

Install **Expo Go** from the App Store or Google Play and scan the QR code. Everything except the import screen and accounts works without any server. To turn import on, deploy `../server` (see its README) and put its URL and token into `.env.local`.

## Accounts (Supabase, free plan)

1. Create a project at https://supabase.com (sign in with GitHub, **New project**, any name and region close to you).
2. Open **SQL Editor → New query**, paste [`../supabase/schema.sql`](../supabase/schema.sql) and press **Run**. It creates the `progress` table, the rules that let each user see only their own row, and the account deletion function.
3. Optional, simpler for now: **Authentication → Sign In / Providers → Email**, turn off **Confirm email**. Otherwise people must open a link from an email before their first sign-in, and Supabase's built-in mailer sends only a few emails an hour.
4. Open **Project Settings → API keys** (or **Connect**) and copy the **Project URL** and the **publishable** key (`sb_publishable_…`, called *anon* in older projects). Put them in `.env.local` as `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_KEY`, then restart with `npx expo start -c`. The publishable key is meant to be inside the app; never use the secret / service_role key there.

Without these two values the app hides the account step and keeps everything on the device.

## Subscriptions (RevenueCat)

Without RevenueCat keys the app runs the subscription screen in **demo mode**: example prices, "Попробовать бесплатно" just starts a pretend trial, and nothing is locked. To charge for real:

1. **App Store Connect** → your app → Subscriptions: create a group "Bonjour Premium" with two auto-renewing products, for example `bonjour_annual` (1 year) and `bonjour_monthly` (1 month). Set prices, and on each add an **introductory offer: Free, 2 weeks**. That is the 14-day trial; the app reads its length and the prices from the store.
2. **Google Play Console** (optional, for Android) → Monetize → Subscriptions: the same two products, each with a base plan and a **free trial offer of 14 days**.
3. **RevenueCat** (free up to $2.5k a month in revenue, app.revenuecat.com): add the iOS app (bundle id `com.yaroslavqaa.bonjour`) and connect it to App Store Connect, create an entitlement named **`premium`**, attach both products, and put them in the default offering as the **Annual** and **Monthly** packages.
4. Copy the public SDK keys into `.env.local` as `EXPO_PUBLIC_RC_IOS_KEY` / `EXPO_PUBLIC_RC_ANDROID_KEY`. From then on the app is locked behind the subscription or trial.

Purchases don't work in Expo Go (RevenueCat runs a preview there); test them in a build from the next section with a Sandbox tester (App Store Connect → Users and Access → Sandbox).

## Test build on your iPhone

Needs a paid Apple Developer account (developer.apple.com, $99 a year) and a free Expo account. On your Mac, in `app/`:

```bash
npx eas-cli@latest login                    # Expo account
npx eas-cli@latest init                     # links the app to your Expo account (commit the change it makes to app.json)
npx eas-cli@latest env:push --environment preview --path .env.local   # the EXPO_PUBLIC_ values for cloud builds
npx eas-cli@latest device:create            # open the link it shows on the iPhone to register it
npx eas-cli@latest build --profile preview --platform ios
```

The build asks you to sign in with your Apple ID once and creates the certificates itself. It runs in the cloud for about 15 minutes, then shows a link and QR code: open it on the iPhone to install. The first time, turn on Settings → Privacy & Security → **Developer Mode** and restart the phone. For Android, `--platform android` gives an APK that installs directly, no paid account needed.

## Build installable apps

The build runs in the cloud with EAS, so no Xcode or Android Studio is needed:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android   # APK to install directly
npx eas-cli@latest build --profile production --platform ios    # for TestFlight / App Store
npx eas-cli@latest submit --platform ios
```

iOS needs an Apple Developer account ($99 a year). Google Play needs a developer account ($25, paid once). Set the `EXPO_PUBLIC_…` values from `.env.local` as EAS environment variables (`eas env:push`) so they get built into the app. Bundle id / package: `com.yaroslavqaa.bonjour` (change it in `app.json` before the first store build if you want a different one).

## Code

| Path | What |
|---|---|
| `App.tsx` | First-launch questions, tab bar and screen switching, reminder rescheduling |
| `src/logic.ts` | Sessions, steps and review intervals, streaks, writing check, reminder plan, personal plan, sync merge (no React) |
| `src/store.tsx` | App state, saving to the device, account and sync |
| `src/supabase.ts` | Supabase client and Russian error messages |
| `src/billing.tsx` | Subscription state, prices and purchases (RevenueCat), demo mode |
| `src/data/` | `cards.json` (copy of the web app's words), `extra.json` (new sets), `presets.ts` (names, topics, levels) |
| `src/screens/` | Welcome (questions and plan), Paywall, Account, Learn, Progress, Sets, Import, Writing, Dictionary |
| `src/notify.ts`, `src/speech.ts`, `src/importApi.ts` | Reminders, voice, import service client |

```bash
npm test          # logic tests
npx tsc --noEmit  # type check
```

`src/data/cards.json` is a copy of `../cards.json`. If you add words to one of them, copy the file to the other too.
