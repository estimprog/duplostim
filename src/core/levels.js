// 30 hand-tuned levels. Every board has an even number of cells so all
// cards can be dealt in pairs. Difficulty grows through board size, theme
// variety and a tighter target time.

const rawLevels = [
  { rows: 2, cols: 2, categoryId: 'animals', parTime: 20 },
  { rows: 2, cols: 3, categoryId: 'animals', parTime: 30 },
  { rows: 2, cols: 4, categoryId: 'vehicles', parTime: 40 },
  { rows: 3, cols: 4, categoryId: 'vehicles', parTime: 55 },
  { rows: 3, cols: 4, categoryId: 'food', parTime: 60 },
  { rows: 3, cols: 4, categoryId: 'space', parTime: 60 },
  { rows: 4, cols: 4, categoryId: 'nature', parTime: 75 },
  { rows: 4, cols: 4, categoryId: 'shapes', parTime: 75 },
  { rows: 4, cols: 4, categoryId: 'animals', parTime: 80 },
  { rows: 3, cols: 6, categoryId: 'vehicles', parTime: 85 },
  { rows: 3, cols: 6, categoryId: 'food', parTime: 90 },
  { rows: 3, cols: 6, categoryId: 'space', parTime: 90 },
  { rows: 4, cols: 5, categoryId: 'nature', parTime: 95 },
  { rows: 4, cols: 5, categoryId: 'shapes', parTime: 95 },
  { rows: 4, cols: 5, categoryId: 'animals', parTime: 100 },
  { rows: 4, cols: 6, categoryId: 'vehicles', parTime: 110 },
  { rows: 4, cols: 6, categoryId: 'food', parTime: 115 },
  { rows: 4, cols: 6, categoryId: 'space', parTime: 115 },
  { rows: 5, cols: 6, categoryId: 'nature', parTime: 130 },
  { rows: 5, cols: 6, categoryId: 'shapes', parTime: 130 },
  { rows: 5, cols: 6, categoryId: 'animals', parTime: 135 },
  { rows: 6, cols: 6, categoryId: 'vehicles', parTime: 155 },
  { rows: 6, cols: 6, categoryId: 'food', parTime: 155 },
  { rows: 6, cols: 6, categoryId: 'space', parTime: 160 },
  { rows: 6, cols: 6, categoryId: 'nature', parTime: 160 },
  { rows: 6, cols: 6, categoryId: 'shapes', parTime: 165 },
  { rows: 6, cols: 6, categoryId: 'animals', parTime: 170 },
  { rows: 6, cols: 6, categoryId: 'vehicles', parTime: 175 },
  { rows: 6, cols: 6, categoryId: 'food', parTime: 180 },
  { rows: 6, cols: 6, categoryId: 'animals', parTime: 190 },
];

export const LEVELS = rawLevels.map((level, index) => ({
  id: index + 1,
  ...level,
  pairs: (level.rows * level.cols) / 2,
}));

export const TOTAL_LEVELS = LEVELS.length;

export const BOARD_SIZES = [
  { rows: 2, cols: 2 },
  { rows: 2, cols: 3 },
  { rows: 2, cols: 4 },
  { rows: 3, cols: 4 },
  { rows: 4, cols: 4 },
  { rows: 3, cols: 6 },
  { rows: 4, cols: 5 },
  { rows: 4, cols: 6 },
  { rows: 5, cols: 6 },
  { rows: 6, cols: 6 },
];

export function getLevel(id) {
  return LEVELS.find((level) => level.id === Number(id)) ?? null;
}

export function getNextLevel(id) {
  const level = getLevel(id);
  return level && level.id < TOTAL_LEVELS ? getLevel(level.id + 1) : null;
}

export function boardLabel(rows, cols) {
  return `${rows} × ${cols}`;
}

export function getQuickParTime(pairs) {
  return Math.max(20, Math.round(pairs * 6 + 18));
}

export function countCompleted(progress) {
  return Object.values(progress?.levels ?? {}).filter((entry) => (entry?.stars ?? 0) > 0).length;
}

export function countStars(progress) {
  return Object.values(progress?.levels ?? {}).reduce(
    (total, entry) => total + Math.max(0, Math.min(3, entry?.stars ?? 0)),
    0,
  );
}
