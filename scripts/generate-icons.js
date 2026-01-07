import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const assetsDir = path.join(process.cwd(), 'assets');
const sourcePng = path.join(assetsDir, 'source-icon.png');
const sourceSvg = path.join(assetsDir, 'source-icon.svg');

// Accept either PNG or SVG as source; prefer PNG if available
let sourcePath = sourcePng;

async function ensureDir(dir) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

async function generate() {
  await ensureDir(assetsDir);
  // If PNG exists use it; otherwise if SVG exists use it. If neither, create a simple SVG placeholder.
  if (!fs.existsSync(sourcePng) && !fs.existsSync(sourceSvg)) {
    // create a simple SVG placeholder
    const placeholderSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <linearGradient id="g" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0%" stop-color="#3b82f6" />
      <stop offset="100%" stop-color="#10b981" />
    </linearGradient>
  </defs>
  <rect width="100%" height="100%" rx="200" fill="url(#g)" />
  <text x="50%" y="52%" font-family="Arial, Helvetica, sans-serif" font-size="420" fill="#fff" text-anchor="middle" dominant-baseline="middle">C</text>
</svg>`;
    fs.writeFileSync(sourceSvg, placeholderSvg, 'utf8');
    console.log('Created placeholder SVG at assets/source-icon.svg');
  }

  if (fs.existsSync(sourcePng)) sourcePath = sourcePng;
  else sourcePath = sourceSvg;

  try {
    // Main app icon (1024x1024 recommended)
    await sharp(sourcePath).resize(1024, 1024, { fit: 'cover' }).png().toFile(path.join(assetsDir, 'icon.png'));
    console.log('Generated assets/icon.png');

    // Adaptive icon foreground (recommended 432x432 or similar)
    await sharp(sourcePath).resize(432, 432, { fit: 'cover' }).png().toFile(path.join(assetsDir, 'adaptive-icon.png'));
    console.log('Generated assets/adaptive-icon.png');

    // Favicon for web (48x48)
    await sharp(sourcePath).resize(48, 48, { fit: 'cover' }).png().toFile(path.join(assetsDir, 'favicon.png'));
    console.log('Generated assets/favicon.png');

    // Small launcher icon variant for some build systems
    await sharp(sourcePath).resize(192, 192, { fit: 'cover' }).png().toFile(path.join(assetsDir, 'icon-192.png'));
    await sharp(sourcePath).resize(512, 512, { fit: 'cover' }).png().toFile(path.join(assetsDir, 'icon-512.png'));
    console.log('Generated icon-192.png and icon-512.png');

    console.log('\nAll icon assets generated. You can now build the app (EAS or expo build) to see the icon on your device.');
  } catch (err) {
    console.error('Error while generating icons:', err);
    process.exit(1);
  }
}

generate();
