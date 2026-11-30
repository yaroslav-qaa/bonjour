# Bonjour import service

Turns a photo or document into French flashcards for the app. The app sends the files here. This service asks Claude to find the words to learn and returns cards in the app's format: `fr`, `ru`, `say` (Cyrillic pronunciation) and `note`. The Anthropic API key stays on this server and is never shipped inside the app.

- Accepts photos (JPEG, PNG, WebP, GIF), PDFs and text files, up to 25 MB per upload.
- Default model: Claude Opus 5.5, with server-side refusal fallbacks turned on. A typical textbook page costs a few cents. Set `IMPORT_MODEL` to use a different model.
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

## Deploy

Any Node host works, for example Render, Railway or Fly.io. Use the start command `npm start` and set `ANTHROPIC_API_KEY` and `APP_TOKEN` as secrets. Then put the public URL and the token into the app's `EXPO_PUBLIC_IMPORT_URL` and `EXPO_PUBLIC_IMPORT_TOKEN`.

```bash
npm run typecheck
npm test
```
