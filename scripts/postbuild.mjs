import { createHash } from 'node:crypto';
import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SW_TEMPLATE } from './service-worker-template.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');

async function walk(directory, relative = '') {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const rel = path.posix.join(relative, entry.name);
    if (entry.isDirectory()) files.push(...(await walk(path.join(directory, entry.name), rel)));
    else files.push(rel);
  }
  return files;
}

const allFiles = (await walk(dist)).sort();
const hash = createHash('sha256');
hash.update(SW_TEMPLATE);
for (const file of allFiles) {
  if (file === 'sw.js') continue;
  hash.update(file);
  hash.update(await readFile(path.join(dist, file)));
}
const version = hash.digest('hex').slice(0, 12);
const precache = allFiles.filter((file) => file !== 'sw.js').map((file) => `./${file}`);
const sw = SW_TEMPLATE.replace('__VERSION__', version).replace('__PRECACHE__', JSON.stringify(precache, null, 2));
await writeFile(path.join(dist, 'sw.js'), sw, 'utf8');
console.log(`✓ dist/sw.js (${precache.length} assets, cache duplostim-v${version})`);
