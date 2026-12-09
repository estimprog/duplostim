import { readFile, access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATEGORIES } from '../src/data/categories.js';
import { LEVELS, BOARD_SIZES } from '../src/core/levels.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];

function flatten(object, prefix = '') {
  return Object.entries(object).flatMap(([key, value]) => {
    const full = prefix ? `${prefix}.${key}` : key;
    return value && typeof value === 'object' && !Array.isArray(value) ? flatten(value, full) : [full];
  });
}

const es = JSON.parse(await readFile(path.join(root, 'src/i18n/es.json'), 'utf8'));
const en = JSON.parse(await readFile(path.join(root, 'src/i18n/en.json'), 'utf8'));
const esKeys = new Set(flatten(es));
const enKeys = new Set(flatten(en));
for (const key of esKeys) if (!enKeys.has(key)) errors.push(`i18n: missing English key "${key}"`);
for (const key of enKeys) if (!esKeys.has(key)) errors.push(`i18n: missing Spanish key "${key}"`);

if (CATEGORIES.length !== 6) errors.push(`categories: expected 6, found ${CATEGORIES.length}`);
let illustrationCount = 0;
for (const category of CATEGORIES) {
  illustrationCount += category.items.length;
  if (category.items.length < 18) errors.push(`categories.${category.id}: only ${category.items.length} illustrations`);
  if (!Array.isArray(category.back) || category.back.length !== 3) {
    errors.push(`categories.${category.id}: expected 3 card-back colors`);
  }
  const ids = new Set(category.items.map((item) => item.id));
  if (ids.size !== category.items.length) errors.push(`categories.${category.id}: duplicate illustration ids`);
  for (const item of category.items) {
    if (!item.svg.startsWith('<svg') || !item.svg.endsWith('</svg>')) {
      errors.push(`categories.${category.id}.${item.id}: invalid inline SVG`);
    }
    if (/undefined|NaN/.test(item.svg)) errors.push(`categories.${category.id}.${item.id}: SVG contains undefined/NaN`);
  }
}

if (LEVELS.length !== 30) errors.push(`levels: expected 30, found ${LEVELS.length}`);
for (const [index, level] of LEVELS.entries()) {
  if (level.id !== index + 1) errors.push(`levels: id mismatch at position ${index}`);
  if ((level.rows * level.cols) % 2 !== 0) errors.push(`levels.${level.id}: odd number of cells`);
  if (level.rows > 6 || level.cols > 6) errors.push(`levels.${level.id}: board larger than 6x6`);
  if (!CATEGORIES.some((category) => category.id === level.categoryId)) {
    errors.push(`levels.${level.id}: unknown category ${level.categoryId}`);
  }
  if (!(level.parTime > 0)) errors.push(`levels.${level.id}: invalid par time`);
}
for (const size of BOARD_SIZES) {
  if ((size.rows * size.cols) % 2 !== 0) errors.push(`board size ${size.rows}x${size.cols} has an odd cell count`);
  if (size.rows > 6 || size.cols > 6) errors.push(`board size ${size.rows}x${size.cols} exceeds 6x6`);
}

const themeCounts = Object.fromEntries(CATEGORIES.map((category) => [category.id, 0]));
for (const [index, level] of LEVELS.entries()) {
  themeCounts[level.categoryId] = (themeCounts[level.categoryId] ?? 0) + 1;
  if (index > 0 && LEVELS[index - 1].categoryId === level.categoryId) {
    errors.push(`levels: repeated theme at levels ${LEVELS[index - 1].id} and ${level.id}`);
  }
}
for (const [theme, count] of Object.entries(themeCounts)) {
  if (count !== 5) errors.push(`levels: theme ${theme} appears ${count} times instead of 5`);
}

const manifest = JSON.parse(await readFile(path.join(root, 'public/manifest.json'), 'utf8'));
if (manifest.orientation !== 'landscape') errors.push('manifest: orientation must be landscape');
if (manifest.start_url !== './' || manifest.scope !== './') errors.push('manifest: start_url and scope must be relative');
for (const icon of manifest.icons ?? []) {
  const iconPath = path.join(root, 'public', icon.src.replace(/^\.\//, ''));
  try {
    await access(iconPath);
  } catch {
    errors.push(`manifest: missing icon ${icon.src}`);
  }
}
for (const required of [
  'public/favicon.svg',
  'public/icons/icon-192.png',
  'public/icons/icon-512.png',
  'public/icons/icon-maskable-512.png',
  'public/icons/apple-touch-icon.png',
  'public/icons/favicon-32x32.png',
  '.github/workflows/deploy.yml',
  '.env.example',
]) {
  try {
    await access(path.join(root, required));
  } catch {
    errors.push(`missing required file ${required}`);
  }
}

if (errors.length) {
  console.error('DuploStim! audit found problems:');
  for (const error of errors) console.error(` - ${error}`);
  process.exit(1);
}

console.log(`✓ i18n: ${esKeys.size} keys match in ES/EN`);
console.log(`✓ collections: ${CATEGORIES.length} categories, ${illustrationCount} inline illustrations`);
console.log(`✓ levels: ${LEVELS.length} valid progressive boards`);
console.log('✓ manifest, PWA icons, workflow and environment template present');
