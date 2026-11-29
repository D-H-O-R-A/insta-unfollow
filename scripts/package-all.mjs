#!/usr/bin/env node
/**
 * Insta Unfollow — Multi-Browser Build & Packaging Pipeline
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Builds and archives clean store-ready packages (zero external `zip` binary needed,
 * using Python's universal `zipfile` module) for:
 * 1. Chrome / Brave / Vivaldi / Arc / Chromium (MV3)
 * 2. Microsoft Edge (MV3)
 * 3. Opera & Opera GX (MV3)
 * 4. Mozilla Firefox Desktop & Firefox Android / Zen / Floorp / Waterfox (MV3)
 * 5. Apple Safari macOS & iOS Web Extension (MV3)
 * + Mozilla AMO reproducible source bundle (`insta-unfollow-source-code.zip`)
 */

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, rmSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const OUT_DIR = join(ROOT, '.output');
const DIST_DIR = join(ROOT, 'dist');
const WXT_BIN = join(ROOT, 'node_modules', 'wxt', 'bin', 'wxt.mjs');

const TARGETS = [
  {
    browser: 'chrome',
    outFolder: 'chrome-mv3',
    zipName: 'insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip',
  },
  {
    browser: 'edge',
    outFolder: 'edge-mv3',
    zipName: 'insta-unfollow-edge-mv3.zip',
  },
  {
    browser: 'opera',
    outFolder: 'opera-mv3',
    zipName: 'insta-unfollow-opera-mv3.zip',
  },
  {
    browser: 'firefox',
    extraArgs: ['--mv3'],
    outFolder: 'firefox-mv3',
    zipName: 'insta-unfollow-firefox-desktop-android-mv3.zip',
  },
  {
    browser: 'safari',
    extraArgs: ['--mv3'],
    outFolder: 'safari-mv3',
    zipName: 'insta-unfollow-safari-webextension-mv3.zip',
  },
];

function createZipFromFolder(sourceDir, outputZipPath, excludeDirs = []) {
  const pyScript = `
import os, sys, zipfile
src, dst, excludes = sys.argv[1], sys.argv[2], set(sys.argv[3].split(',')) if sys.argv[3] else set()
with zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(src):
        dirs[:] = [d for d in dirs if d not in excludes]
        for f in sorted(files):
            full = os.path.join(root, f)
            rel = os.path.relpath(full, src)
            zf.write(full, rel)
`;
  execFileSync('python3', ['-c', pyScript, sourceDir, outputZipPath, excludeDirs.join(',')], {
    stdio: 'inherit',
  });
}

if (existsSync(DIST_DIR)) {
  rmSync(DIST_DIR, { recursive: true, force: true });
}
mkdirSync(DIST_DIR, { recursive: true });

for (const t of TARGETS) {
  console.log(`\n[Insta Unfollow] Building target: ${t.browser}...`);
  const args = [WXT_BIN, 'build', '-b', t.browser, ...(t.extraArgs || [])];
  execFileSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });

  const builtFolder = join(OUT_DIR, t.outFolder);
  const destZip = join(DIST_DIR, t.zipName);
  createZipFromFolder(builtFolder, destZip);
  console.log(`[Insta Unfollow] Packaged -> dist/${t.zipName}`);
}

const sourceZip = join(DIST_DIR, 'insta-unfollow-source-code.zip');
createZipFromFolder(ROOT, sourceZip, ['node_modules', '.output', 'dist', '.wxt', '.git']);
console.log('[Insta Unfollow] Packaged -> dist/insta-unfollow-source-code.zip');
console.log('\n[Insta Unfollow] All multi-browser packages built successfully in dist/.');
