import sharp from 'sharp';
import { CATEGORIES } from '../src/data/categories.js';

const failures = [];
let rendered = 0;
for (const category of CATEGORIES) {
  for (const item of category.items) {
    try {
      const buffer = await sharp(Buffer.from(item.svg)).resize(64, 64).png().toBuffer();
      if (buffer.length < 100) throw new Error('empty render');
      rendered += 1;
    } catch (error) {
      failures.push(`${category.id}/${item.id}: ${error.message}`);
    }
    if (!item.label.es || !item.label.en) failures.push(`${category.id}/${item.id}: missing bilingual label`);
  }
}

if (failures.length) {
  console.error('DuploStim! illustration audit failed:');
  for (const failure of failures) console.error(` - ${failure}`);
  process.exit(1);
}
console.log(`✓ illustrations: ${rendered} inline SVGs render correctly`);
