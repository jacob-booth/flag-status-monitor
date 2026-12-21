#!/usr/bin/env node
/**
 * PWA Icon Generator for Flag Status Monitor
 * Generates all required PWA icons using the official 50-star flag.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createUSFlagIconSVG, createUSFlagSVG } from './src/js/utils/usFlag.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log('🇺🇸 Generating PWA icons for Flag Status Monitor...');

  const assetsDir = path.join(__dirname, 'public', 'assets');
  if (!fs.existsSync(assetsDir)) {
    fs.mkdirSync(assetsDir, { recursive: true });
  }

  const sizes = [72, 96, 128, 144, 152, 192, 384, 512];

  for (const size of sizes) {
    console.log(`  Creating ${size}x${size} icon...`);
    const filename = path.join(assetsDir, `icon-${size}x${size}.svg`);
    fs.writeFileSync(filename, createUSFlagIconSVG(size));
    console.log(`  ✅ Saved ${filename}`);
  }

  console.log('  Creating Apple Touch Icon (180x180)...');
  fs.writeFileSync(path.join(assetsDir, 'apple-touch-icon.svg'), createUSFlagIconSVG(180));
  console.log('  ✅ Saved assets/apple-touch-icon.svg');

  console.log('  Creating favicon (32x32)...');
  fs.writeFileSync(
    path.join(assetsDir, 'favicon.svg'),
    `<?xml version="1.0" encoding="UTF-8"?>\n${createUSFlagSVG()}\n`
  );
  console.log('  ✅ Saved assets/favicon.svg');

  console.log('\n🎉 All PWA icons generated successfully!');
}

main().catch(console.error);
