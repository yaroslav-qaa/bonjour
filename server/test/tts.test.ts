import { test } from 'node:test';
import assert from 'node:assert/strict';
import { speakAll, TtsError } from '../src/tts.ts';

test('speakAll dedupes, skips failures and caches', async () => {
  const asked: string[] = [];
  const fake = (async (_url: string, init: { body: string }) => {
    const body = JSON.parse(init.body);
    const text = body.input.text as string;
    assert.equal(body.voice.languageCode, /[а-я]/i.test(text) ? 'ru-RU' : body.voice.languageCode);
    asked.push(text);
    if (text === 'boom') return new Response('{"error":{"message":"bad"}}', { status: 400 });
    return new Response(JSON.stringify({ audioContent: Buffer.from(text).toString('base64') }));
  }) as unknown as typeof fetch;
  const out = await speakAll(['Le chat', 'Le chat', ' La pomme ', 'boom', 42, ''], 'fr', fake);
  assert.deepEqual(Object.keys(out).sort(), ['La pomme', 'Le chat']);
  assert.equal(Buffer.from(out['Le chat'], 'base64').toString(), 'Le chat');
  await speakAll(['Le chat'], 'fr', fake);
  assert.equal(asked.filter((t) => t === 'Le chat').length, 1);
  await speakAll(['Le chat'], 'ru', fake); // other language, not from the cache
  assert.equal(asked.filter((t) => t === 'Le chat').length, 2);
  await assert.rejects(speakAll('x', 'fr', fake), TtsError);
});
