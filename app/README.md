# Bonjour: native app (iOS and Android)

French flashcards for Russian speakers, built with Expo (SDK 58) and React Native. It's a port of the web app in the repository root, with these additions:

- **47 preset sets.** The 42 sets from the web app now have names, topics and levels (A1/A2), and there are 5 new ones: café and restaurant, transport, colors, animals and nature, feelings. You can switch each set, or a whole topic, on and off.
- **Your own sets from a photo or document.** Take a photo with the camera, pick photos, or pick a PDF or text file. The import service (`../server`) finds the French words and returns cards with translation, pronunciation and a note. You review them and save them as a set.
- **Pronunciation.** 🔊 reads the French aloud with the phone's French voice.
- **Reminders on the phone.** Daily local notifications at times you choose, with today's progress in the text. They need no server or push keys. Once today's goal is met, the remaining reminders for that day are skipped.
- **Swipe to answer.** Swipe right for "Знаю", left for "Не знаю"; tap to flip.
- **First-time tips.** Each screen explains itself the first time it opens ("Показать подсказки заново" in Sets brings them back).
- **Spaced repetition.** A word counts as learned after 3 "Знаю". It then comes back for review after 2, 6, 14 and 30 days.

Progress is stored on the device (AsyncStorage).

## Run it on your phone

```bash
cd app
npm install
cp .env.example .env.local   # fill in the import service address and token
npx expo start
```

Install **Expo Go** from the App Store or Google Play and scan the QR code. Everything except the import screen works without the import service. To turn import on, deploy `../server` (see its README) and put its URL and token into `.env.local`.

## Build installable apps

The build runs in the cloud with EAS, so no Xcode or Android Studio is needed:

```bash
npx eas-cli@latest login
npx eas-cli@latest build --profile preview --platform android   # APK to install directly
npx eas-cli@latest build --profile production --platform ios    # for TestFlight / App Store
npx eas-cli@latest submit --platform ios
```

iOS needs an Apple Developer account ($99 a year). Google Play needs a developer account ($25, paid once). Set `EXPO_PUBLIC_IMPORT_URL` and `EXPO_PUBLIC_IMPORT_TOKEN` as EAS environment variables so they get built into the app. Bundle id / package: `com.yaroslavqaa.bonjour` (change it in `app.json` before the first store build if you want a different one).

## Code

| Path | What |
|---|---|
| `App.tsx` | Tab bar and screen switching, reminder rescheduling |
| `src/logic.ts` | Sessions, steps and review intervals, streaks, writing check, reminder plan (no React) |
| `src/store.tsx` | App state and saving to the device |
| `src/data/` | `cards.json` (copy of the web app's words), `extra.json` (new sets), `presets.ts` (names, topics, levels) |
| `src/screens/` | Learn, Progress, Sets, Import, Writing, Dictionary |
| `src/notify.ts`, `src/speech.ts`, `src/importApi.ts` | Reminders, voice, import service client |

```bash
npm test          # logic tests
npx tsc --noEmit  # type check
```

`src/data/cards.json` is a copy of `../cards.json`. If you add words to one of them, copy the file to the other too.
