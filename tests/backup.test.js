import test from 'node:test';
import assert from 'node:assert/strict';
import { createBackupEnvelope, inspectBackup, readBackupEnvelope } from '../src/services/backup.js';

const payload = {
  progress: { maxUnlocked: 3, levels: { 1: { stars: 3 }, 2: { stars: 1 } }, totals: { games: 2, matches: 8 } },
  included: { decks: true, preferences: true },
  preferences: { locale: 'es', soundMuted: false, quickChoice: { categoryId: 'animals', rows: 4, cols: 4 } },
  decks: [
    {
      id: 'deck-1',
      name: 'Family',
      images: [{ id: 'photo-1', dataUrl: 'data:image/webp;base64,AAAA' }],
    },
  ],
};

test('an encrypted backup round-trips and hides its content', async () => {
  const envelope = await createBackupEnvelope(payload, { password: 'correct horse battery' });
  const serialized = JSON.stringify(envelope);
  assert.equal(envelope.encrypted, true);
  assert.equal(serialized.includes('"maxUnlocked"'), false);
  assert.equal(serialized.includes('Family'), false);
  const inspected = inspectBackup(serialized);
  assert.equal(inspected.encrypted, true);
  const restored = await readBackupEnvelope(serialized, { password: 'correct horse battery' });
  assert.deepEqual(restored.progress, payload.progress);
  assert.deepEqual(restored.decks, payload.decks);
  assert.equal(restored.preferences.locale, 'es');
});

test('a wrong password is rejected', async () => {
  const envelope = await createBackupEnvelope(payload, { password: 'right password' });
  await assert.rejects(
    () => readBackupEnvelope(JSON.stringify(envelope), { password: 'wrong password' }),
    (error) => error.code === 'wrong-password',
  );
});

test('a backup without a password still round-trips but is clearly unencrypted', async () => {
  const envelope = await createBackupEnvelope(payload, { password: '' });
  assert.equal(envelope.encrypted, false);
  const restored = await readBackupEnvelope(JSON.stringify(envelope), { password: '' });
  assert.deepEqual(restored.progress, payload.progress);
});

test('foreign or damaged files are rejected', async () => {
  await assert.rejects(() => readBackupEnvelope('{"hello":"world"}'), (error) => error.code === 'invalid-file');
  await assert.rejects(() => readBackupEnvelope('not json'), (error) => error.code === 'invalid-file');
});

test('unsafe key-derivation settings in a crafted file are rejected', async () => {
  const envelope = await createBackupEnvelope(payload, { password: 'right password' });
  envelope.kdf.iterations = 999_999_999;
  await assert.rejects(
    () => readBackupEnvelope(JSON.stringify(envelope), { password: 'right password' }),
    (error) => error.code === 'invalid-file',
  );
});
