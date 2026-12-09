import { animals } from './icons/animals.js';
import { vehicles } from './icons/vehicles.js';
import { food } from './icons/food.js';
import { space } from './icons/space.js';
import { nature } from './icons/nature.js';
import { shapes } from './icons/shapes.js';

const categoryList = [animals, vehicles, food, space, nature, shapes].map((category) => ({
  ...category,
  nameKey: `categories.${category.id}`,
}));

export const CATEGORIES = categoryList;
export const CATEGORY_BY_ID = new Map(categoryList.map((category) => [category.id, category]));

export function getCategory(id) {
  return CATEGORY_BY_ID.get(id) ?? CATEGORIES[0];
}

export function getCategoryLabel(category, locale = 'es') {
  return category?.label?.[locale] ?? category?.id ?? '';
}

export function getIconLabel(icon, locale = 'es') {
  return icon?.label?.[locale] ?? icon?.id ?? '';
}

export const TOTAL_ILLUSTRATIONS = CATEGORIES.reduce((total, category) => total + category.items.length, 0);
