import { clamp } from './utils.js';

/**
 * Shared board geometry used by the game and by the layout audit.
 * Returns a card size that always fits inside the available stage.
 */
export function computeBoardMetrics({
  availableWidth,
  availableHeight,
  rows,
  cols,
  maxCardWidth = 148,
}) {
  const width = Math.max(1, Number(availableWidth) || 1);
  const height = Math.max(1, Number(availableHeight) || 1);
  const gap = clamp(Math.min(width, height) * 0.014, 3, 12);
  const widthLimit = (width - gap * (cols - 1)) / cols;
  const heightLimit = (height - gap * (rows - 1)) / rows;
  const aspect = rows >= 5 ? 0.88 : 0.78;

  let cardWidth = Math.min(widthLimit, heightLimit * aspect, maxCardWidth);
  let cardHeight = cardWidth / aspect;
  if (cardHeight > heightLimit) {
    cardHeight = heightLimit;
    cardWidth = cardHeight * aspect;
  }
  cardWidth = Math.max(16, Math.floor(cardWidth * 10) / 10);
  cardHeight = Math.max(18, Math.floor(cardHeight * 10) / 10);

  const boardWidth = cols * cardWidth + gap * (cols - 1);
  const boardHeight = rows * cardHeight + gap * (rows - 1);
  return {
    cardWidth,
    cardHeight,
    gap: Math.round(gap * 10) / 10,
    boardWidth,
    boardHeight,
    fitsWidth: boardWidth <= width + 0.5,
    fitsHeight: boardHeight <= height + 0.5,
  };
}
