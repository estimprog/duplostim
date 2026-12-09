import test from 'node:test';
import assert from 'node:assert/strict';
import { ProgressStore } from '../src/core/progress.js';

function installLocalStorage() {
  const values = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => (values.has(key) ? values.get(key) : null),
      setItem: (key, value) => values.set(key, String(value)),
      removeItem: (key) => values.delete(key),
    },
  };
  return values;
}

test('progress keeps the best level result and unlocks the next level', () => {
  installLocalStorage();
  const store = new ProgressStore();
  store.recordLevelResult(1, { stars: 2, score: 400, time: 20, moves: 4, matches: 2 });
  assert.equal(store.isUnlocked(2), true);
  store.recordLevelResult(1, { stars: 1, score: 900, time: 10, moves: 2, matches: 2 });
  assert.equal(store.getLevel(1).stars, 2, 'more stars wins even with a lower score');
});

test('a Drive backup merge never loses local stars or unlocked levels', () => {
  installLocalStorage();
  const store = new ProgressStore();
  store.recordLevelResult(1, { stars: 2, score: 500, time: 18, moves: 4, matches: 2 });
  store.mergeBackup({
    maxUnlocked: 7,
    levels: {
      1: { stars: 3, bestScore: 700, bestTime: 12, moves: 2 },
      4: { stars: 2, bestScore: 300, bestTime: 30, moves: 6 },
    },
    totals: { games: 9, matches: 12 },
  });
  assert.equal(store.get().maxUnlocked, 7);
  assert.equal(store.getLevel(1).stars, 3);
  assert.equal(store.getLevel(4).stars, 2);
  assert.equal(store.get().totals.games, 9);
});

test('a local backup can replace progress exactly', () => {
  installLocalStorage();
  const store = new ProgressStore();
  store.recordLevelResult(1, { stars: 2, score: 500, time: 18, moves: 4, matches: 2 });
  store.replaceWith({
    maxUnlocked: 2,
    levels: { 1: { stars: 3, bestScore: 650, bestTime: 11, moves: 2 } },
    totals: { games: 1, matches: 2 },
  });
  assert.equal(store.get().maxUnlocked, 2);
  assert.equal(store.getLevel(1).bestScore, 650);
  assert.equal(store.getLevel(1).stars, 3);
});
