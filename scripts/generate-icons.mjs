import { readFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const svgPath = path.join(root, 'public', 'favicon.svg');
const outDir = path.join(root, 'public', 'icons');
const svg = await readFile(svgPath);

await mkdir(outDir, { recursive: true });

async function renderPng(size, file, { background = null, inset = 0 } = {}) {
  const target = path.join(outDir, file);
  if (background) {
    const innerSize = Math.round(size * (1 - inset * 2));
    const inner = await sharp(svg, { density: 512 })
      .resize(innerSize, innerSize, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    await sharp({
      create: {
        width: size,
        height: size,
        channels: 4,
        background,
      },
    })
      .composite([{ input: inner, gravity: 'center' }])
      .png()
      .toFile(target);
  } else {
    await sharp(svg, { density: 512 }).resize(size, size, { fit: 'contain' }).png().toFile(target);
  }
  console.log(`✓ ${path.relative(root, target)} (${size}×${size})`);
}

await renderPng(192, 'icon-192.png');
await renderPng(512, 'icon-512.png');
await renderPng(512, 'icon-maskable-512.png', { background: '#ff6b5f', inset: 0.1 });
await renderPng(180, 'apple-touch-icon.png', { background: '#ff6b5f' });
await renderPng(32, 'favicon-32x32.png');

console.log('DuploStim! icon set generated.');
