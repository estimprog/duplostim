import { safeStorage } from '../services/storage.js';
import { TOTAL_LEVELS } from './levels.js';

const KEY = 'duplostim.progress.v1';

function emptyProgress() {
  return {
    version: 1,
    maxUnlocked: 1,
    levels: {},
    totals: { games: 0, matches: 0 },
    updatedAt: new Date().toISOString(),
  };
}

function normalize(raw) {
  const base = emptyProgress();
  if (!raw || typeof raw !== 'object') return base;
  const levels = {};
  for (const [id, entry] of Object.entries(raw.levels ?? {})) {
    const numericId = Number(id);
    if (!Number.isInteger(numericId) || numericId < 1 || numericId > TOTAL_LEVELS || !entry) continue;
    levels[numericId] = {
      stars: Math.max(0, Math.min(3, Number(entry.stars) || 0)),
      bestScore: Math.max(0, Number(entry.bestScore) || 0),
      bestTime: Math.max(0, Number(entry.bestTime) || 0),
      moves: Math.max(0, Number(entry.moves) || 0),
      completedAt: typeof entry.completedAt === 'string' ? entry.completedAt : null,
    };
  }
  return {
    ...base,
    maxUnlocked: Math.max(1, Math.min(TOTAL_LEVELS, Number(raw.maxUnlocked) || 1)),
    levels,
    totals: {
      games: Math.max(0, Number(raw.totals?.games) || 0),
      matches: Math.max(0, Number(raw.totals?.matches) || 0),
    },
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : base.updatedAt,
  };
}

function betterEntry(a, b) {
  if (!a) return b;
  if (!b) return a;
  if (b.stars !== a.stars) return b.stars > a.stars ? b : a;
  if (b.bestScore !== a.bestScore) return b.bestScore > a.bestScore ? b : a;
  if (a.bestTime === 0) return b;
  if (b.bestTime === 0) return a;
  return b.bestTime < a.bestTime ? b : a;
}

export class ProgressStore {
  constructor() {
    this.data = normalize(safeStorage.getJSON(KEY, null));
  }

  get() {
    return this.data;
  }

  isUnlocked(levelId) {
    return Number(levelId) <= this.data.maxUnlocked;
  }

  getLevel(levelId) {
    return this.data.levels[Number(levelId)] ?? null;
  }

  recordLevelResult(levelId, { stars, score, time, moves, matches = 0 }) {
    const id = Number(levelId);
    const previous = this.data.levels[id] ?? null;
    const candidate = {
      stars: Math.max(1, Math.min(3, Number(stars) || 1)),
      bestScore: Math.max(0, Math.round(Number(score) || 0)),
      bestTime: Math.max(0, Math.round(Number(time) || 0)),
      moves: Math.max(0, Math.round(Number(moves) || 0)),
      completedAt: new Date().toISOString(),
    };
    const best = betterEntry(previous, candidate);
    this.data.levels[id] = best;
    this.data.maxUnlocked = Math.min(TOTAL_LEVELS, Math.max(this.data.maxUnlocked, id + 1));
    this.data.totals.games += 1;
    this.data.totals.matches += Math.max(0, Math.round(matches));
    this.data.updatedAt = new Date().toISOString();
    this.save();
    return {
      entry: best,
      isNewBest: !previous || betterEntry(previous, candidate) === candidate,
      unlockedNext: id < TOTAL_LEVELS,
    };
  }

  save() {
    safeStorage.setJSON(KEY, this.data);
  }

  exportData() {
    return JSON.parse(JSON.stringify(this.data));
  }

  mergeBackup(raw) {
    const incoming = normalize(raw);
    const merged = normalize(this.data);
    merged.maxUnlocked = Math.max(merged.maxUnlocked, incoming.maxUnlocked);
    for (const [id, entry] of Object.entries(incoming.levels)) {
      merged.levels[id] = betterEntry(merged.levels[id], entry);
    }
    merged.totals.games = Math.max(merged.totals.games, incoming.totals.games);
    merged.totals.matches = Math.max(merged.totals.matches, incoming.totals.matches);
    merged.updatedAt = new Date().toISOString();
    this.data = merged;
    this.save();
    return merged;
  }

  replaceWith(raw) {
    this.data = normalize(raw);
    this.save();
    return this.data;
  }
}
