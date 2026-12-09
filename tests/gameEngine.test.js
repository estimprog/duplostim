import test from 'node:test';
import assert from 'node:assert/strict';
import { MemoryGame } from '../src/core/gameEngine.js';

function cardsFromFaces(faces) {
  return faces.flatMap((face) => [
    { faceKey: face, label: face },
    { faceKey: face, label: face },
  ]);
}

function createGame(faces, options = {}) {
  let now = 0;
  const events = [];
  const game = new MemoryGame({
    rows: 2,
    cols: Math.max(2, faces.length),
    cards: cardsFromFaces(faces),
    parTime: 60,
    autoTick: false,
    now: () => now,
    onEvent: (event) => events.push(event),
    ...options,
  });
  return {
    game,
    events,
    advance(ms) {
      now += ms;
    },
    now() {
      return now;
    },
  };
}

test('matching a pair scores points and completes the board', () => {
  const { game, events } = createGame(['star', 'heart']);
  game.start();
  assert.equal(game.flip(0).type, 'flip');
  const match = game.flip(1);
  assert.equal(match.type, 'match');
  assert.equal(game.score, 100);
  assert.equal(game.matches, 1);
  game.flip(2);
  game.flip(3);
  assert.equal(game.state, 'won');
  assert.ok(game.result);
  assert.ok(game.result.stars >= 1 && game.result.stars <= 3);
  assert.ok(events.some((event) => event.type === 'win'));
});

test('a rapid third card is ignored while a mismatch is resolving', () => {
  const { game } = createGame(['a', 'b', 'c']);
  game.start();
  game.flip(0);
  assert.equal(game.flip(2).type, 'mismatch');
  assert.equal(game.flip(4).type, 'ignored');
  assert.equal(game.moves, 1);
  assert.equal(game.flipped.length, 2);
  game.clearMismatch();
  assert.equal(game.flipped.length, 0);
  assert.equal(game.flip(4).type, 'flip');
});

test('double tapping the same card only flips it once', () => {
  const { game } = createGame(['a', 'b']);
  game.start();
  game.flip(0);
  assert.equal(game.flip(0).type, 'ignored');
  assert.equal(game.flipped.length, 1);
});

test('the timer freezes while paused for any reason', () => {
  const { game, advance } = createGame(['a', 'b']);
  game.start();
  advance(5000);
  assert.equal(game.pause('orientation'), true);
  assert.equal(game.getElapsedMs(), 5000);
  advance(3000);
  assert.equal(game.getElapsedMs(), 5000);
  game.pause('manual');
  game.resume('orientation');
  assert.equal(game.state, 'paused');
  game.resume('manual');
  advance(2000);
  assert.equal(game.getElapsedMs(), 7000);
});

test('repeated photo faces still match and count as separate pairs', () => {
  const { game } = createGame(['photo', 'photo']);
  game.start();
  assert.equal(game.flip(0).type, 'flip');
  assert.equal(game.flip(1).type, 'match');
  assert.equal(game.flip(2).type, 'flip');
  assert.equal(game.flip(3).type, 'match');
  assert.equal(game.state, 'won');
  assert.equal(game.matches, 2);
});
