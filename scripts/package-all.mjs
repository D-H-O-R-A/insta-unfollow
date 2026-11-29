#!/usr/bin/env node
/**
 * Insta Unfollow — Multi-Browser Build & Installer Packaging Pipeline
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Generates ready-to-install browser extension packages in `downloads/` (committed to GitHub)
 * and `dist/` (for CI / Store submission):
 * 1. Chrome / Brave / Vivaldi / Arc / Chromium (.zip MV3)
 * 2. Microsoft Edge (.zip MV3)
 * 3. Opera & Opera GX (.zip MV3)
 * 4. Mozilla Firefox Desktop & Firefox Android / Zen / Floorp / Waterfox (.zip + .xpi MV3)
 * 5. Apple Safari macOS & iOS Web Extension (.zip MV3)
 * + Reproducible source archive for Mozilla AMO (`insta-unfollow-source-code.zip`)
 */

import { execFileSync } from 'node:child_process';
import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const OUT_DIR = join(ROOT, '.output');
const DIST_DIR = join(ROOT, 'dist');
const DOWNLOADS_DIR = join(ROOT, 'downloads');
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
    xpiName: 'insta-unfollow-firefox-desktop-android.xpi',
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

for (const dir of [DIST_DIR, DOWNLOADS_DIR]) {
  if (existsSync(dir)) {
    rmSync(dir, { recursive: true, force: true });
  }
  mkdirSync(dir, { recursive: true });
}

for (const t of TARGETS) {
  console.log(`\n[Insta Unfollow] Building target: ${t.browser}...`);
  const args = [WXT_BIN, 'build', '-b', t.browser, ...(t.extraArgs || [])];
  execFileSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });

  const builtFolder = join(OUT_DIR, t.outFolder);
  // Pretty-print manifest.json with 2-space indentation for clean store auditability
  const manifestPath = join(builtFolder, 'manifest.json');
  const parsedManifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  writeFileSync(manifestPath, JSON.stringify(parsedManifest, null, 2) + '\n', 'utf8');

  const distZip = join(DIST_DIR, t.zipName);
  const dlZip = join(DOWNLOADS_DIR, t.zipName);

  createZipFromFolder(builtFolder, distZip);
  copyFileSync(distZip, dlZip);
  console.log(`[Insta Unfollow] Packaged -> downloads/${t.zipName}`);

  if (t.xpiName) {
    copyFileSync(distZip, join(DIST_DIR, t.xpiName));
    copyFileSync(distZip, join(DOWNLOADS_DIR, t.xpiName));
    console.log(`[Insta Unfollow] Packaged -> downloads/${t.xpiName}`);
  }
}

const sourceZip = join(DIST_DIR, 'insta-unfollow-source-code.zip');
createZipFromFolder(ROOT, sourceZip, [
  'node_modules',
  '.output',
  'dist',
  'downloads',
  'chrome-extension',
  '.wxt',
  '.git',
]);
console.log('[Insta Unfollow] Packaged -> dist/insta-unfollow-source-code.zip');

// Sync visible local Chrome unpacked folder (`chrome-extension/`) for instant local reloading
const localChromeUnpacked = join(ROOT, 'chrome-extension');
if (existsSync(localChromeUnpacked)) {
  rmSync(localChromeUnpacked, { recursive: true, force: true });
}
cpSync(join(OUT_DIR, 'chrome-mv3'), localChromeUnpacked, { recursive: true });
console.log('[Insta Unfollow] Synced -> chrome-extension/ (ready for chrome://extensions reload)');
console.log('\n[Insta Unfollow] All browser installer packages built in downloads/ and dist/.');
