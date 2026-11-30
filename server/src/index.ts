// Import service for the Bonjour app: photo or document in, French flashcards out.
// The Anthropic API key stays here, never in the app.
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import Anthropic from '@anthropic-ai/sdk';
import { extractCards, InputError, MODEL, type InputFile } from './extract.ts';

const PORT = Number(process.env.PORT || 8787);
const APP_TOKEN = process.env.APP_TOKEN || ''; // shared secret the app sends in x-app-token
const MAX_BODY = 25 * 1024 * 1024;
const LIMIT_PER_HOUR = Number(process.env.LIMIT_PER_HOUR || 30);

const client = new Anthropic();
const hits = new Map<string, number[]>();

function send(res: ServerResponse, status: number, body: unknown) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new InputError('File is too large (max 25 MB).')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < 3600e3);
  list.push(now);
  hits.set(ip, list);
  return list.length > LIMIT_PER_HOUR;
}

createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') return send(res, 200, { ok: true, model: MODEL });
  if (req.method !== 'POST' || req.url !== '/import') return send(res, 404, { error: 'Not found' });
  if (APP_TOKEN && req.headers['x-app-token'] !== APP_TOKEN) return send(res, 401, { error: 'Wrong app token' });
  const ip = String(req.headers['x-forwarded-for'] || req.socket.remoteAddress || '').split(',')[0].trim();
  if (rateLimited(ip)) return send(res, 429, { error: 'Too many uploads. Try again in an hour.' });

  try {
    const body = JSON.parse(await readBody(req)) as { files?: InputFile[]; text?: string };
    const files = Array.isArray(body.files) ? body.files.filter((f) => f && typeof f.data === 'string' && typeof f.mediaType === 'string') : [];
    const result = await extractCards(client, files, typeof body.text === 'string' ? body.text : undefined);
    send(res, 200, result);
  } catch (e) {
    if (e instanceof InputError || e instanceof SyntaxError) return send(res, 400, { error: e.message });
    if (e instanceof Anthropic.RateLimitError) return send(res, 503, { error: 'The service is busy. Try again in a minute.' });
    if (e instanceof Anthropic.BadRequestError) { console.error(e.message); return send(res, 400, { error: 'This file could not be read.' }); }
    if (e instanceof Anthropic.APIError) { console.error(e.status, e.message); return send(res, 502, { error: 'The service is unavailable. Try again later.' }); }
    console.error(e);
    send(res, 500, { error: 'Something went wrong.' });
  }
}).listen(PORT, () => console.log(`Bonjour import service on :${PORT}, model ${MODEL}`));
