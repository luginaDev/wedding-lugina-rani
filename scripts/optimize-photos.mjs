// Converts your original photos into small, fast WebP files with the site's
// "moonlight" colour grade, so every photo sits naturally in the night-sky page.
//   1. Put photos in  photos-original/  (JPG / PNG). They are used in name order.
//   2. Run:  npm run photos
// Output: public/photos/01.webp (large), 01-sm.webp (small), public/og.jpg, src/photos.json
import sharp from 'sharp';
import { readdir, mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';

const SRC = 'photos-original';
const OUT = 'public/photos';

const files = (await readdir(SRC))
  .filter((f) => /\.(jpe?g|png|webp|avif|tiff?)$/i.test(f))
  .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

if (!files.length) {
  console.log(`No photos found in ${SRC}/ — add your JPG/PNG files there first.`);
  process.exit(1);
}

// A faint blue tint and slightly darker corners; the photo itself stays natural
function vignette(w, h) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs>
      <radialGradient id="v" cx="50%" cy="52%" r="75%">
        <stop offset="0.5" stop-color="#0b1433" stop-opacity="0"/>
        <stop offset="1" stop-color="#0b1433" stop-opacity="0.3"/>
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="#1a2550" fill-opacity="0.05"/>
    <rect width="100%" height="100%" fill="url(#v)"/>
  </svg>`);
}

/** Resize to the large size and apply the soft moonlight grade. Returns a lossless buffer. */
async function gradeLarge(input) {
  const resized = await sharp(input)
    .rotate()
    .resize({ width: 2100, height: 2100, fit: 'inside', withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true });
  const { width, height } = resized.info;
  return sharp(resized.data)
    .modulate({ brightness: 0.86 })
    .composite([{ input: vignette(width, height), blend: 'over' }])
    .png()
    .toBuffer();
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const manifest = [];
let first = null;
for (const [i, file] of files.entries()) {
  const name = String(i + 1).padStart(2, '0');
  const graded = await gradeLarge(path.join(SRC, file));
  first ??= graded;
  const large = await sharp(graded).webp({ quality: 84 }).toFile(path.join(OUT, `${name}.webp`));
  const small = await sharp(graded)
    .resize({ width: 1080, height: 1080, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(path.join(OUT, `${name}-sm.webp`));
  manifest.push({ file: name, w: large.width, h: large.height });
  console.log(`✓ ${file} → ${name}.webp (${Math.round(large.size / 1024)} KB) + small (${Math.round(small.size / 1024)} KB)`);
}

// Link preview image for WhatsApp / social media
await sharp(first).resize(1200, 630, { fit: 'cover', position: 'attention' }).jpeg({ quality: 82 }).toFile('public/og.jpg');

await writeFile('src/photos.json', JSON.stringify(manifest, null, 2) + '\n');
console.log(`\nDone! ${files.length} photos ready. Link preview saved to public/og.jpg`);
