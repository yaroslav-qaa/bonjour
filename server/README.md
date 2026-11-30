# Bonjour import service

Turns a photo or document into French flashcards for the app. The app sends the files here. This service asks Claude to find the words to learn and returns cards in the app's format: `fr`, `ru`, `say` (Cyrillic pronunciation) and `note`. The Anthropic API key stays on this server and is never shipped inside the app.

- Accepts photos (JPEG, PNG, WebP, GIF), PDFs and text files, up to 25 MB per upload.
- Default model: Claude Haiku 5.5 at low effort, about a tenth of a cent per page. Set `IMPORT_MODEL` (for example `claude-sonnet-5-5` or `claude-opus-5-5`) and `IMPORT_EFFORT` (`low`, `medium`, `high`) to change it. Opus and Sonnet get server-side refusal fallbacks. Each import logs its token usage.
- `POST /tts` with `{ texts: [...], lang?: 'fr' | 'ru' }` returns French (or, for dictation from Russian, Russian) audio (base64 MP3) for imported words, so they sound the same on every phone. It uses Google Cloud Text-to-Speech: set `GOOGLE_TTS_KEY` to an API key with that API enabled (optional `GOOGLE_TTS_VOICE`, e.g. `fr-FR-Neural2-F`). Without the key it answers 503 and the app uses the phone's voice. Preset words don't use it: their recordings ship with the app (`app/public/audio`).
- Protected by a shared token (`APP_TOKEN`, sent by the app as `x-app-token`) and a per-IP limit (`LIMIT_PER_HOUR`, default 30).

## Run

Needs Node 22.18 or newer (it runs the TypeScript directly).

```bash
cd server
npm install
ANTHROPIC_API_KEY=sk-ant-... APP_TOKEN=change-me npm start
curl localhost:8787/health
```

`POST /import` with JSON `{ "files": [{ "name": "page.jpg", "mediaType": "image/jpeg", "data": "<base64>" }] }` returns `{ "title": "...", "cards": [...] }`. Errors come back as `{ "error": "..." }` in Russian, because the app shows them as they are.

## Deploy (free, on Render)

`render.yaml` in the repository root describes the service, so Render sets it up from the repo:

1. Get an API key at https://console.anthropic.com (Settings → API keys) and add some credit under Billing.
2. Sign in at https://render.com with GitHub, then choose **New → Blueprint** and pick the `bonjour` repository (branch `native-app` until it is merged).
3. Render asks for `ANTHROPIC_API_KEY`: paste the key there. It creates `APP_TOKEN` by itself.
4. When the deploy is live, open the service and copy its URL (like `https://bonjour-import.onrender.com`). Copy `APP_TOKEN` from the Environment tab too.
5. Put both into `app/.env.local` as `EXPO_PUBLIC_IMPORT_URL` and `EXPO_PUBLIC_IMPORT_TOKEN`, then restart `npx expo start`.

The free plan sleeps after 15 minutes without requests, and waking up takes about a minute. The app pings the service as soon as the import screen opens, so it is usually awake by the time you upload.

Any other Node host works too: use the start command `npm start` and set the same two secrets.

```bash
npm run typecheck
npm test
```
