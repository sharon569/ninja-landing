// Rasterizes the outlined v2 logo SVGs (scripts/brand-v2/outline-logo.py) to PNG.
//   node scripts/brand-v2/render-png.mjs
// Lockups: 1200px wide (+ @2x 2400px). Marks: 512 and 1024 px. Transparent background.
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dir = path.join(root, 'public/brand/v2/assets');

for (const f of (await readdir(dir)).filter((n) => n.endsWith('.svg'))) {
  const svg = await readFile(path.join(dir, f));
  const base = f.replace(/\.svg$/, '');
  const isMark = base.startsWith('ninja-mark');
  const sizes = isMark ? [512, 1024] : [1200, 2400];
  for (const w of sizes) {
    const meta = await sharp(svg).metadata();
    const density = Math.min(2400, Math.ceil((72 * w) / meta.width));
    const out = isMark ? `${base}-${w}.png` : `${base}${w === 2400 ? '@2x' : ''}.png`;
    await sharp(svg, { density }).resize({ width: w }).png({ compressionLevel: 9 }).toFile(path.join(dir, out));
    console.log(out);
  }
}
