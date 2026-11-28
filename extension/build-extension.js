#!/usr/bin/env node
/**
 * CrocoFile Extension Builder
 *
 * Packages the extension into dist/extension/ (unpacked, ready for chrome://extensions)
 * and dist/crocofile-extension.zip (ready for Chrome Web Store submission).
 *
 * Usage:
 *   node extension/build-extension.js
 *
 * What it copies:
 *   - extension/manifest.json  → dist/extension/manifest.json
 *   - extension/popup.*        → dist/extension/extension/
 *   - extension/background.js  → dist/extension/extension/
 *   - extension/icons/         → dist/extension/extension/icons/
 *   - All tool folders (pdf-to-word/, pdf-merge/, etc.)
 *   - vendor/, js/, css/, style.css, script.js, *.html (root), *.ico, *.svg, *.png
 *
 * Icons note:
 *   Real PNG icons must be placed in extension/icons/ before running this script.
 *   Required: icon16.png, icon48.png, icon128.png
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist', 'extension');

// Files / dirs to include from the project root
const INCLUDE = [
  'vendor',
  'js',
  'css',
  'style.css',
  'script.js',
  'index.html',
  // NOTE: manifest.json is NOT included here — the extension manifest is copied separately above.
  // The PWA manifest.json must NOT overwrite extension/manifest.json in the dist folder.
  'icon.svg',
  'favicon.ico',
  'crocofile-logo.png',
  'vpixel-logo.png',
  // Tool pages
  'pdf-to-word',
  'pdf-merge',
  'pdf-split',
  'pdf-compress',
  'pdf-compress-to-100kb',
  'pdf-rotate',
  'pdf-extract',
  'pdf-organize',
  'pdf-to-image',
  'image-to-pdf',
  'image-compress',
  'word-to-pdf',
  'excel-to-pdf',
  'html-to-pdf',
  'spreadsheet-to-pdf',
];

function copyRecursive(src, dest) {
  const stat = fs.statSync(src);
  if (stat.isDirectory()) {
    fs.mkdirSync(dest, { recursive: true });
    for (const child of fs.readdirSync(src)) {
      copyRecursive(path.join(src, child), path.join(dest, child));
    }
  } else {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(src, dest);
  }
}

// Clean dist
fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// Copy extension/manifest.json to root of dist
fs.copyFileSync(
  path.join(ROOT, 'extension', 'manifest.json'),
  path.join(DIST, 'manifest.json')
);

// Copy extension/ files (popup, background, icons, etc.) into dist/extension/
const EXT_SRC = path.join(ROOT, 'extension');
const EXT_DEST = path.join(DIST, 'extension');
fs.mkdirSync(EXT_DEST, { recursive: true });
for (const file of fs.readdirSync(EXT_SRC)) {
  if (file === 'manifest.json' || file === 'build-extension.js') continue;
  copyRecursive(path.join(EXT_SRC, file), path.join(EXT_DEST, file));
}

// Copy tool pages and assets from root
for (const item of INCLUDE) {
  const src = path.join(ROOT, item);
  if (!fs.existsSync(src)) {
    console.warn(`[skip] ${item} not found`);
    continue;
  }
  copyRecursive(src, path.join(DIST, item));
}

console.log(`\n✅ Extension built to: dist/extension/\n`);
console.log(`📦 To test in Chrome:`);
console.log(`   1. Open chrome://extensions`);
console.log(`   2. Enable "Developer mode" (top right)`);
console.log(`   3. Click "Load unpacked" and select: ${DIST}`);
console.log(`\n📋 To create a zip for the Chrome Web Store:`);
console.log(`   Zip the contents of dist/extension/ (not the folder itself)\n`);
