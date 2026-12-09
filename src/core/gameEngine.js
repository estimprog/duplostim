import { clamp } from './utils.js';

/**
 * Pure memory-game state machine.
 * UI concerns (timers, animations, audio) stay outside; the engine only
 * exposes deterministic state transitions and events.
 */
export class MemoryGame {
  constructor({
    rows,
    cols,
    cards,
    mode = 'level',
    levelId = null,
    categoryId = null,
    deckName = null,
    parTime = 60,
    onEvent = () => {},
    now = () => performance.now(),
    autoTick = true,
  }) {
    if (!Array.isArray(cards) || cards.length === 0 || cards.length % 2 !== 0) {
      throw new Error('MemoryGame needs an even, non-empty card list');
    }
    this.rows = rows;
    this.cols = cols;
    this.cards = cards.map((card, index) => ({
      ...card,
      index,
      matched: false,
    }));
    this.totalPairs = cards.length / 2;
    this.mode = mode;
    this.levelId = levelId;
    this.categoryId = categoryId;
    this.deckName = deckName;
    this.parTime = parTime;
    this.onEvent = onEvent;
    this.now = now;
    this.autoTick = autoTick;

    this.state = 'ready';
    this.pauseReasons = new Set();
    this.flipped = [];
    this.lock = false;
    this.elapsedMs = 0;
    this.segmentStartedAt = null;
    this.timer = null;

    this.moves = 0;
    this.matches = 0;
    this.mistakes = 0;
    this.streak = 0;
    this.maxStreak = 0;
    this.score = 0;
    this.result = null;
  }

  emit(type, payload = {}) {
    this.onEvent({ type, ...payload, state: this.snapshot() });
  }

  start() {
    if (this.state !== 'ready') return;
    this.state = 'playing';
    this.segmentStartedAt = this.now();
    this.startTimer();
    this.emit('start');
  }

  startTimer() {
    if (!this.autoTick || this.timer || this.state === 'won') return;
    this.timer = setInterval(() => {
      this.emit('tick', { elapsedMs: this.getElapsedMs() });
    }, 250);
  }

  stopTimer() {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  pause(reason = 'manual') {
    if (this.state === 'won' || this.state === 'ready') return false;
    this.pauseReasons.add(reason);
    if (this.pauseReasons.size !== 1 || this.state === 'paused') return false;
    this.elapsedMs += Math.max(0, this.now() - (this.segmentStartedAt ?? this.now()));
    this.segmentStartedAt = null;
    this.state = 'paused';
    this.stopTimer();
    this.emit('pause', { reason });
    return true;
  }

  resume(reason = 'manual') {
    if (this.state === 'won') return false;
    this.pauseReasons.delete(reason);
    if (this.pauseReasons.size > 0 || this.state !== 'paused') return false;
    this.state = 'playing';
    this.segmentStartedAt = this.now();
    this.startTimer();
    this.emit('resume', { reason });
    return true;
  }

  isPaused() {
    return this.state === 'paused';
  }

  getElapsedMs() {
    if (this.segmentStartedAt == null) return this.elapsedMs;
    return this.elapsedMs + Math.max(0, this.now() - this.segmentStartedAt);
  }

  getElapsedSeconds() {
    return Math.ceil(this.getElapsedMs() / 1000);
  }

  flip(index) {
    const card = this.cards[index];
    if (this.state !== 'playing' || this.lock || !card || card.matched || this.flipped.includes(index)) {
      return { type: 'ignored' };
    }
    if (this.flipped.length >= 2) return { type: 'ignored' };

    this.flipped.push(index);
    this.emit('flip', { index, card });

    if (this.flipped.length < 2) return { type: 'flip', index };

    this.moves += 1;
    const [firstIndex, secondIndex] = this.flipped;
    const first = this.cards[firstIndex];
    const second = this.cards[secondIndex];

    if (first.faceKey === second.faceKey) {
      first.matched = true;
      second.matched = true;
      this.flipped = [];
      this.matches += 1;
      const multiplier = Math.min(3, 1 + this.streak * 0.25);
      const points = Math.round(100 * multiplier);
      this.score += points;
      this.streak += 1;
      this.maxStreak = Math.max(this.maxStreak, this.streak);
      const event = {
        type: 'match',
        indices: [firstIndex, secondIndex],
        points,
        multiplier,
        streak: this.streak,
        matches: this.matches,
        totalPairs: this.totalPairs,
      };
      this.emit('match', event);
      if (this.matches === this.totalPairs) this.finish();
      return event;
    }

    this.lock = true;
    this.mistakes += 1;
    this.streak = 0;
    const event = { type: 'mismatch', indices: [firstIndex, secondIndex] };
    this.emit('mismatch', event);
    return event;
  }

  clearMismatch() {
    if (!this.lock) return false;
    this.flipped = [];
    this.lock = false;
    this.emit('unflip');
    return true;
  }

  finish() {
    if (this.state === 'won') return;
    if (this.segmentStartedAt != null) {
      this.elapsedMs += Math.max(0, this.now() - this.segmentStartedAt);
      this.segmentStartedAt = null;
    }
    this.stopTimer();
    this.pauseReasons.clear();
    this.state = 'won';

    const elapsedSeconds = Math.max(1, Math.round(this.elapsedMs / 1000));
    const accuracy = this.moves > 0 ? this.matches / this.moves : 1;
    const speed = clamp(this.parTime / elapsedSeconds, 0, 1);
    const comboRatio = this.totalPairs > 0 ? this.maxStreak / this.totalPairs : 0;
    const performance = 0.5 * accuracy + 0.3 * speed + 0.2 * comboRatio;
    const stars = performance >= 0.8 ? 3 : performance >= 0.55 ? 2 : 1;
    const timeBonus = Math.max(0, Math.round((this.parTime - elapsedSeconds) * 8));
    const accuracyBonus = Math.max(0, 300 - this.mistakes * 25);
    const comboBonus = this.maxStreak * 20;
    const finalScore = this.score + timeBonus + accuracyBonus + comboBonus;

    this.result = {
      stars,
      score: finalScore,
      baseScore: this.score,
      timeBonus,
      accuracyBonus,
      comboBonus,
      time: elapsedSeconds,
      moves: this.moves,
      matches: this.matches,
      mistakes: this.mistakes,
      maxStreak: this.maxStreak,
      accuracy: Math.round(accuracy * 100),
      performance: Math.round(performance * 100),
    };
    this.emit('win', this.result);
  }

  snapshot() {
    return {
      state: this.state,
      rows: this.rows,
      cols: this.cols,
      moves: this.moves,
      matches: this.matches,
      mistakes: this.mistakes,
      score: this.score,
      streak: this.streak,
      maxStreak: this.maxStreak,
      totalPairs: this.totalPairs,
      flipped: [...this.flipped],
      lock: this.lock,
      elapsedMs: this.getElapsedMs(),
      paused: this.state === 'paused',
      pauseReasons: [...this.pauseReasons],
      result: this.result,
    };
  }

  destroy() {
    this.stopTimer();
    this.onEvent = () => {};
  }
}
