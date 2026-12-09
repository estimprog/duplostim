import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBoardCards } from '../src/core/board.js';
import { CATEGORIES } from '../src/data/categories.js';

function seededRandom(seed = 12345) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

test('a 6x6 category board uses 18 unique pairs and 36 cards', () => {
  const board = buildBoardCards({
    rows: 6,
    cols: 6,
    category: CATEGORIES[0],
    random: seededRandom(),
  });
  assert.equal(board.cards.length, 36);
  assert.equal(board.uniqueFaces, 18);
  const counts = new Map();
  for (const card of board.cards) counts.set(card.faceKey, (counts.get(card.faceKey) ?? 0) + 1);
  assert.equal(counts.size, 18);
  for (const count of counts.values()) assert.equal(count, 2);
});

test('a short custom deck repeats faces while keeping every face count even', () => {
  const images = [
    { id: 'one', dataUrl: 'data:image/webp;base64,AAAA' },
    { id: 'two', dataUrl: 'data:image/webp;base64,BBBB' },
  ];
  const board = buildBoardCards({
    rows: 6,
    cols: 6,
    customDeck: { id: 'deck', name: 'Test', images },
    random: seededRandom(7),
  });
  assert.equal(board.cards.length, 36);
  assert.equal(board.uniqueFaces, 2);
  assert.equal(board.repeats, true);
  const counts = new Map();
  for (const card of board.cards) counts.set(card.faceKey, (counts.get(card.faceKey) ?? 0) + 1);
  for (const count of counts.values()) assert.equal(count % 2, 0);
});
