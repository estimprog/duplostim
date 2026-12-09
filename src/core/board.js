import { shuffle } from './utils.js';

/**
 * Builds a shuffled list of cards for a board.
 * Matching is by faceKey, so small custom decks can safely repeat photos
 * while still behaving like a real memory game.
 */
export function buildBoardCards({
  rows,
  cols,
  category = null,
  customDeck = null,
  locale = 'es',
  random = Math.random,
}) {
  const cellCount = rows * cols;
  const pairCount = cellCount / 2;
  if (!Number.isInteger(pairCount) || pairCount < 1) {
    throw new Error('The board needs an even number of cells');
  }

  const cards = [];
  let uniqueFaces = 0;

  if (customDeck) {
    const images = shuffle(customDeck.images ?? [], random);
    if (images.length === 0) throw new Error('The custom deck is empty');
    uniqueFaces = Math.min(images.length, pairCount);
    for (let pair = 0; pair < pairCount; pair += 1) {
      const image = images[pair % images.length];
      for (let copy = 0; copy < 2; copy += 1) {
        cards.push({
          faceKey: `photo:${image.id}`,
          kind: 'image',
          dataUrl: image.dataUrl,
          label: image.name || customDeck.name,
          deckId: customDeck.id,
        });
      }
    }
  } else {
    if (!category || category.items.length === 0) throw new Error('No illustrations for this board');
    const chosen = shuffle(category.items, random).slice(0, Math.min(pairCount, category.items.length));
    // Extremely large boards are not allowed, but repeat safely if a future
    // category has fewer illustrations than a board needs.
    for (let pair = 0; pair < pairCount; pair += 1) {
      const icon = chosen[pair % chosen.length];
      for (let copy = 0; copy < 2; copy += 1) {
        cards.push({
          faceKey: `icon:${icon.id}`,
          kind: 'svg',
          svg: icon.svg,
          label: icon.label?.[locale] ?? icon.id,
          iconId: icon.id,
        });
      }
    }
    uniqueFaces = Math.min(pairCount, chosen.length);
  }

  return {
    cards: shuffle(cards, random),
    pairCount,
    uniqueFaces,
    repeats: pairCount > uniqueFaces,
  };
}
