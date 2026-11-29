#!/usr/bin/env node
/**
 * Insta Unfollow — Strict Multi-Store JSON & Package Validator
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Validates `manifest.json`, `_locales/<lang>/messages.json`, and referenced assets
 * for Chrome Web Store, Edge Add-ons, Opera Add-ons, Firefox AMO, and Safari Web Extensions.
 */

import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const OUT = join(ROOT, '.output');

const REQUIRED_LOCALES = ['pt_BR', 'en', 'es', 'zh_CN', 'ru'];

const TARGET_SPECS = [
  {
    name: 'Google Chrome / Brave / Vivaldi / Arc (MV3)',
    folder: 'chrome-mv3',
    zipFile: 'downloads/insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip',
    check(manifest) {
      assert.equal(typeof manifest.author, 'object', 'Chrome MV3 author must be { email } object');
      assert.ok(manifest.author.email, 'Chrome MV3 author.email required');
      assert.equal(manifest.minimum_chrome_version, '109');
      assert.equal(manifest.developer, undefined, 'Chrome warns on unrecognized developer key');
      assert.equal(manifest.browser_specific_settings, undefined);
      assert.equal(typeof manifest.background?.service_worker, 'string');
    },
  },
  {
    name: 'Microsoft Edge Add-ons (MV3)',
    folder: 'edge-mv3',
    zipFile: 'downloads/insta-unfollow-edge-mv3.zip',
    check(manifest) {
      assert.equal(typeof manifest.author, 'object');
      assert.equal(manifest.minimum_chrome_version, '109');
      assert.equal(manifest.developer, undefined);
      assert.equal(typeof manifest.background?.service_worker, 'string');
    },
  },
  {
    name: 'Opera & Opera GX Add-ons (MV3)',
    folder: 'opera-mv3',
    zipFile: 'downloads/insta-unfollow-opera-mv3.zip',
    check(manifest) {
      assert.equal(manifest.developer?.name, 'Diego Oris');
      assert.equal(manifest.developer?.url, 'https://diegooris.ch');
      assert.equal(manifest.minimum_chrome_version, '109');
      assert.equal(typeof manifest.background?.service_worker, 'string');
    },
  },
  {
    name: 'Mozilla Firefox Desktop & Android / Zen / Floorp (MV3)',
    folder: 'firefox-mv3',
    zipFile: 'downloads/insta-unfollow-firefox-desktop-android-mv3.zip',
    xpiFile: 'downloads/insta-unfollow-firefox-desktop-android.xpi',
    check(manifest) {
      assert.equal(typeof manifest.author, 'string');
      assert.equal(manifest.developer?.name, 'Diego Oris');
      const gecko = manifest.browser_specific_settings?.gecko;
      assert.ok(gecko, 'Firefox requires browser_specific_settings.gecko');
      assert.equal(gecko.id, 'insta-unfollow@diegooris.ch');
      assert.deepEqual(gecko.data_collection_permissions, { required: ['none'] });
      assert.ok(manifest.browser_specific_settings?.gecko_android?.strict_min_version);
      assert.ok(Array.isArray(manifest.background?.scripts), 'Firefox MV3 uses background.scripts');
    },
  },
  {
    name: 'Apple Safari macOS & iOS Web Extension (MV3)',
    folder: 'safari-mv3',
    zipFile: 'downloads/insta-unfollow-safari-webextension-mv3.zip',
    check(manifest) {
      assert.equal(typeof manifest.author, 'string');
      assert.equal(manifest.browser_specific_settings?.safari?.strict_min_version, '16.4');
      assert.equal(typeof manifest.background?.service_worker, 'string');
    },
  },
];

let totalChecks = 0;

for (const spec of TARGET_SPECS) {
  const dir = join(OUT, spec.folder);
  assert.ok(existsSync(dir), `Missing build folder: ${dir}`);

  const zipPath = join(ROOT, spec.zipFile);
  assert.ok(existsSync(zipPath) && statSync(zipPath).size > 50_000, `Missing/empty ${spec.zipFile}`);
  if (spec.xpiFile) {
    const xpiPath = join(ROOT, spec.xpiFile);
    assert.ok(existsSync(xpiPath) && statSync(xpiPath).size > 50_000, `Missing/empty ${spec.xpiFile}`);
  }

  const rawManifest = readFileSync(join(dir, 'manifest.json'), 'utf8');
  assert.ok(!rawManifest.startsWith('\uFEFF'), 'manifest.json must not contain UTF-8 BOM');
  const manifest = JSON.parse(rawManifest);

  // Universal MV3 checks
  assert.equal(manifest.manifest_version, 3);
  assert.equal(manifest.name, '__MSG_extName__');
  assert.equal(manifest.description, '__MSG_extDescription__');
  assert.equal(manifest.default_locale, 'pt_BR');
  assert.equal(manifest.homepage_url, 'https://diegooris.ch');
  assert.deepEqual(manifest.permissions, ['storage', 'alarms']);
  assert.deepEqual(manifest.host_permissions, ['https://www.instagram.com/*']);

  // Verify all referenced files exist
  for (const relIcon of Object.values(manifest.icons || {})) {
    assert.ok(existsSync(join(dir, relIcon)), `Missing icon ${relIcon} in ${spec.folder}`);
  }
  assert.ok(existsSync(join(dir, manifest.action.default_popup)), 'Missing popup.html');
  for (const cs of manifest.content_scripts || []) {
    for (const jsFile of cs.js || []) {
      assert.ok(existsSync(join(dir, jsFile)), `Missing content script ${jsFile}`);
    }
  }
  if (manifest.background?.service_worker) {
    assert.ok(existsSync(join(dir, manifest.background.service_worker)));
  }
  if (manifest.background?.scripts) {
    for (const bg of manifest.background.scripts) {
      assert.ok(existsSync(join(dir, bg)));
    }
  }

  // Validate all 5 _locales/*/messages.json
  const localesDir = join(dir, '_locales');
  const presentLocales = readdirSync(localesDir).sort();
  assert.deepEqual(presentLocales, [...REQUIRED_LOCALES].sort());

  for (const loc of REQUIRED_LOCALES) {
    const msgPath = join(localesDir, loc, 'messages.json');
    const rawMsg = readFileSync(msgPath, 'utf8');
    assert.ok(!rawMsg.startsWith('\uFEFF'), `${loc}/messages.json must not contain BOM`);
    const msgs = JSON.parse(rawMsg);

    const extName = msgs.extName?.message;
    const extDesc = msgs.extDescription?.message;
    assert.ok(extName && extName.length <= 45, `${loc} extName exceeds 45 chars (${extName?.length})`);
    assert.ok(
      !extName.toLowerCase().startsWith('instagram'),
      `${loc} extName must not start with trademark "Instagram"`,
    );
    assert.ok(
      extDesc && extDesc.length <= 132,
      `${loc} extDescription exceeds 132 chars (${extDesc?.length})`,
    );
  }

  spec.check(manifest);
  totalChecks += 1;
  console.log(`✓ [MANIFEST OK] ${spec.name}`);
}

console.log(`\nAll ${totalChecks} browser targets and ${REQUIRED_LOCALES.length} locales passed strict store validation.`);
