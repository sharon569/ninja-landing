// Generates the favicon set + default OG image from the brand shuriken.
//
//   node scripts/generate-brand-assets.mjs
//
// Outputs (all in public/):
//   favicon.svg            vector shuriken (same geometry as the logo mark)
//   favicon.ico            32 + 48 px (PNG-in-ICO)
//   apple-touch-icon.png   180 px, Ninja Black background
//   icon-192.png, icon-512.png  for site.webmanifest
//   og-default.png         1200x630, < 200KB
//
// Icons are rasterized with sharp from public/brand/assets/shuriken-mark-1024.png.
// The OG image is rendered with a local Chrome (puppeteer-core) so Hebrew text
// is shaped correctly; set CHROME_PATH if Chrome lives elsewhere.
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pub = (p) => path.join(root, 'public', p);

const NINJA_BLACK = '#08090c';
const BLADE_RED = '#ff2a3c';
const DEEP_RED = '#8b0000';
const SHOGUN_GOLD = '#ffd166';

// Same 4-point geometry as the logo mark in Nav/Footer (viewBox 0 0 64 64).
const SHURIKEN_PATH = 'M32 4 L38 26 L60 32 L38 38 L32 60 L26 38 L4 32 L26 26 Z';

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="${BLADE_RED}"/>
      <stop offset="1" stop-color="${DEEP_RED}"/>
    </linearGradient>
  </defs>
  <path d="${SHURIKEN_PATH}" fill="url(#g)" stroke="${SHOGUN_GOLD}" stroke-width="2.4" stroke-linejoin="round"/>
  <circle cx="32" cy="32" r="5.5" fill="${NINJA_BLACK}" stroke="${SHOGUN_GOLD}" stroke-width="1.6"/>
</svg>
`;

const markPng = await readFile(pub('brand/assets/shuriken-mark-1024.png'));

async function iconOnBlack(size, padRatio = 0.12) {
  const inner = Math.round(size * (1 - padRatio * 2));
  const mark = await sharp(markPng).resize(inner, inner).png().toBuffer();
  return sharp({ create: { width: size, height: size, channels: 4, background: NINJA_BLACK } })
    .composite([{ input: mark, gravity: 'center' }])
    .png({ compressionLevel: 9 })
    .toBuffer();
}

async function transparentIcon(size) {
  return sharp(markPng).resize(size, size).png({ compressionLevel: 9 }).toBuffer();
}

/** Pack PNG buffers into a .ico container (PNG-compressed entries). */
function buildIco(entries) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(entries.length, 4);
  const dir = Buffer.alloc(16 * entries.length);
  let offset = 6 + dir.length;
  entries.forEach(({ size, data }, i) => {
    const o = i * 16;
    dir.writeUInt8(size >= 256 ? 0 : size, o);
    dir.writeUInt8(size >= 256 ? 0 : size, o + 1);
    dir.writeUInt8(0, o + 2);
    dir.writeUInt8(0, o + 3);
    dir.writeUInt16LE(1, o + 4);
    dir.writeUInt16LE(32, o + 6);
    dir.writeUInt32LE(data.length, o + 8);
    dir.writeUInt32LE(offset, o + 12);
    offset += data.length;
  });
  return Buffer.concat([header, dir, ...entries.map((e) => e.data)]);
}

await writeFile(pub('favicon.svg'), faviconSvg);
await writeFile(
  pub('favicon.ico'),
  buildIco([
    { size: 32, data: await transparentIcon(32) },
    { size: 48, data: await transparentIcon(48) },
  ]),
);
await writeFile(pub('apple-touch-icon.png'), await iconOnBlack(180));
await writeFile(pub('icon-192.png'), await iconOnBlack(192));
await writeFile(pub('icon-512.png'), await iconOnBlack(512));
console.log('icons: done');

/* ---------------------------- OG image ---------------------------- */
const chromePath = process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const markDataUri = `data:image/png;base64,${(await sharp(markPng).resize(420, 420).png().toBuffer()).toString('base64')}`;

const ogHtml = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  html, body { width: 1200px; height: 630px; cursor: none; }
  body {
    background: radial-gradient(ellipse at 18% 50%, rgba(255,42,60,0.22), transparent 55%), ${NINJA_BLACK};
    font-family: 'Heebo', 'Rubik', Arial, sans-serif; color: #fff; overflow: hidden; position: relative;
  }
  .grid { position: absolute; inset: 0; background-image:
    linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px);
    background-size: 60px 60px; }
  .mark { position: absolute; left: 70px; top: 105px; width: 420px; height: 420px; }
  .text { position: absolute; right: 80px; top: 0; bottom: 0; width: 640px; display: flex; flex-direction: column; justify-content: center; }
  .brand { direction: ltr; text-align: right; font-weight: 900; font-size: 44px; letter-spacing: 0.14em; }
  .brand i { font-style: normal; font-weight: 500; font-size: 22px; letter-spacing: 0.3em; color: ${SHOGUN_GOLD}; margin-left: 12px; }
  .slogan { margin-top: 34px; font-weight: 900; font-size: 74px; line-height: 1.08; }
  .slogan em { font-style: normal; color: ${BLADE_RED}; display: block; }
  .sub { margin-top: 30px; font-size: 27px; font-weight: 500; color: #c9ccd4; line-height: 1.45; }
  .bar { position: absolute; bottom: 0; left: 0; right: 0; height: 8px; background: linear-gradient(90deg, ${DEEP_RED}, ${BLADE_RED}, ${SHOGUN_GOLD}); }
</style></head><body>
  <div class="grid"></div>
  <img class="mark" src="${markDataUri}" alt="">
  <div class="text">
    <div class="brand">NINJA<i>DIGITAL</i></div>
    <div class="slogan">שקטים בעבודה.<em>קולניים בתוצאות.</em></div>
    <div class="sub">אתרים · Google Ads · Meta · SEO · Flashy<br>לקוחות בישראל ובארה״ב</div>
  </div>
  <div class="bar"></div>
</body></html>`;

const { default: puppeteer } = await import('puppeteer-core');
const browser = await puppeteer.launch({ executablePath: chromePath, headless: true, args: ['--hide-scrollbars'] });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 630, deviceScaleFactor: 1 });
  await page.setContent(ogHtml, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const shot = await page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: 1200, height: 630 } });
  const og = await sharp(shot).png({ palette: true, quality: 90, compressionLevel: 9, effort: 10 }).toBuffer();
  await writeFile(pub('og-default.png'), og);
  console.log(`og-default.png: ${(og.length / 1024).toFixed(1)} KB`);
  if (og.length > 200 * 1024) throw new Error('og-default.png is over 200KB');
} finally {
  await browser.close();
}
