import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toBlocks, InputError } from '../src/extract.ts';

test('photos, PDFs and text files become content blocks', () => {
  const blocks = toBlocks([
    { mediaType: 'image/jpeg', data: 'AAA' },
    { mediaType: 'application/pdf', data: 'BBB' },
    { mediaType: 'text/plain', data: Buffer.from('le chat').toString('base64') },
  ]);
  assert.deepEqual(blocks.map((b) => b.type), ['image', 'document', 'document', 'text']);
  assert.equal((blocks[2] as any).source.data, 'le chat');
});

test('unsupported files and empty uploads are rejected', () => {
  assert.throws(() => toBlocks([{ mediaType: 'image/heic', data: 'x' }]), InputError);
  assert.throws(() => toBlocks([]), InputError);
  assert.equal(toBlocks([], 'la pomme').length, 2);
});
