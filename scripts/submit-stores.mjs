#!/usr/bin/env node
/**
 * Insta Unfollow — Official Extension Store API Publisher
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Publishes validated extension bundles directly via official store REST APIs:
 * - Mozilla Firefox Add-ons (AMO API v5 — supports brand-new & existing extensions)
 * - Google Chrome Web Store API
 * - Microsoft Edge Partner Center Publish API v1
 */

import crypto from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');

function loadEnvSubmit() {
  const envPath = join(ROOT, '.env.submit');
  if (!existsSync(envPath)) return;
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function createAmoJwt(issuer, secret) {
  const b64url = (obj) =>
    Buffer.from(JSON.stringify(obj)).toString('base64url');
  const now = Math.floor(Date.now() / 1000);
  const header = b64url({ alg: 'HS256', typ: 'JWT' });
  const payload = b64url({
    iss: issuer,
    jti: crypto.randomUUID(),
    iat: now,
    exp: now + 300,
  });
  const sig = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payload}`)
    .digest('base64url');
  return `${header}.${payload}.${sig}`;
}

async function submitFirefoxAmo() {
  const issuer = process.env.AMO_JWT_ISSUER;
  const secret = process.env.AMO_JWT_SECRET;
  if (!issuer || !secret) {
    console.log(
      '⏭ [Firefox AMO] Skipped: set AMO_JWT_ISSUER & AMO_JWT_SECRET in .env.submit (https://addons.mozilla.org/developers/addon/api/key/)',
    );
    return false;
  }

  console.log('\n[Firefox AMO] Uploading downloads/insta-unfollow-firefox-desktop-android.xpi...');
  const xpiBuf = readFileSync(
    join(ROOT, 'downloads', 'insta-unfollow-firefox-desktop-android.xpi'),
  );
  const form = new FormData();
  form.append('upload', new Blob([xpiBuf], { type: 'application/x-xpinstall' }), 'insta-unfollow.xpi');
  form.append('channel', 'listed');

  const uploadRes = await fetch('https://addons.mozilla.org/api/v5/addons/upload/', {
    method: 'POST',
    headers: { Authorization: `JWT ${createAmoJwt(issuer, secret)}` },
    body: form,
  });

  const uploadData = await uploadRes.json();
  if (!uploadRes.ok) {
    throw new Error(`Firefox AMO upload failed (${uploadRes.status}): ${JSON.stringify(uploadData)}`);
  }

  const uploadUuid = uploadData.uuid;
  console.log(`[Firefox AMO] Upload UUID: ${uploadUuid} — waiting for automated AMO validation...`);

  let validated = false;
  for (let i = 0; i < 30; i++) {
    await new Promise((r) => setTimeout(r, 4000));
    const checkRes = await fetch(
      `https://addons.mozilla.org/api/v5/addons/upload/${uploadUuid}/`,
      { headers: { Authorization: `JWT ${createAmoJwt(issuer, secret)}` } },
    );
    const checkData = await checkRes.json();
    if (checkData.processed) {
      if (!checkData.valid) {
        throw new Error(`AMO validation errors: ${JSON.stringify(checkData.validation)}`);
      }
      validated = true;
      break;
    }
  }
  if (!validated) throw new Error('Timed out waiting for AMO upload validation.');

  // Attach source zip and create/update addon version
  const srcZipPath = join(ROOT, 'dist', 'insta-unfollow-source-code.zip');
  const versionForm = new FormData();
  versionForm.append('upload', uploadUuid);
  if (existsSync(srcZipPath)) {
    versionForm.append(
      'source',
      new Blob([readFileSync(srcZipPath)], { type: 'application/zip' }),
      'insta-unfollow-source-code.zip',
    );
  }
  versionForm.append(
    'approval_notes',
    'Open-source GPL-3.0 repo: https://github.com/D-H-O-R-A/insta-unfollow\nBuild with Node 22 LTS: `npm ci && npm run build:firefox` -> outputs to `.output/firefox-mv3/`.',
  );

  // Check if addon already exists on AMO
  const addonId = encodeURIComponent('insta-unfollow@diegooris.ch');
  const existsCheck = await fetch(
    `https://addons.mozilla.org/api/v5/addons/addon/${addonId}/`,
    { headers: { Authorization: `JWT ${createAmoJwt(issuer, secret)}` } },
  );

  if (existsCheck.status === 404) {
    // Brand-new addon creation
    const createBody = {
      version: { upload: uploadUuid },
      categories: { firefox: ['social-communication'], android: ['other'] },
      summary: {
        'pt-BR': 'Analise com segurança quem não segue de volta, proteja contatos e gerencie seguidores localmente.',
        'en-US': 'Safely audit non-followers, protect contacts, and manage followers 100% locally.',
      },
    };
    const createRes = await fetch('https://addons.mozilla.org/api/v5/addons/addon/', {
      method: 'POST',
      headers: {
        Authorization: `JWT ${createAmoJwt(issuer, secret)}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(createBody),
    });
    const created = await createRes.json();
    if (!createRes.ok) {
      throw new Error(`AMO create addon failed (${createRes.status}): ${JSON.stringify(created)}`);
    }
    console.log(`✓ [Firefox AMO] Published new listing: ${created.url || 'submitted for review'}`);
  } else {
    const verRes = await fetch(
      `https://addons.mozilla.org/api/v5/addons/addon/${addonId}/versions/`,
      {
        method: 'POST',
        headers: { Authorization: `JWT ${createAmoJwt(issuer, secret)}` },
        body: versionForm,
      },
    );
    const verData = await verRes.json();
    if (!verRes.ok) {
      throw new Error(`AMO version submit failed (${verRes.status}): ${JSON.stringify(verData)}`);
    }
    console.log('✓ [Firefox AMO] Submitted new version with source archive successfully!');
  }
  return true;
}

async function submitChromeWebStore() {
  const { CHROME_EXTENSION_ID, CHROME_CLIENT_ID, CHROME_CLIENT_SECRET, CHROME_REFRESH_TOKEN } =
    process.env;
  if (!CHROME_EXTENSION_ID || !CHROME_CLIENT_ID || !CHROME_CLIENT_SECRET || !CHROME_REFRESH_TOKEN) {
    console.log(
      '⏭ [Chrome Web Store] Skipped: set CHROME_EXTENSION_ID, CHROME_CLIENT_ID, CHROME_CLIENT_SECRET & CHROME_REFRESH_TOKEN in .env.submit',
    );
    return false;
  }

  console.log('\n[Chrome Web Store] Requesting OAuth2 access token...');
  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id: CHROME_CLIENT_ID,
      client_secret: CHROME_CLIENT_SECRET,
      refresh_token: CHROME_REFRESH_TOKEN,
      grant_type: 'refresh_token',
    }),
  });
  const tokenData = await tokenRes.json();
  if (!tokenRes.ok || !tokenData.access_token) {
    throw new Error(`Chrome OAuth failed: ${JSON.stringify(tokenData)}`);
  }

  const zipBuf = readFileSync(
    join(ROOT, 'downloads', 'insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip'),
  );
  const upRes = await fetch(
    `https://www.googleapis.com/upload/chromewebstore/v1.1/items/${CHROME_EXTENSION_ID}`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'x-goog-api-version': '2',
      },
      body: zipBuf,
    },
  );
  const upData = await upRes.json();
  if (!upRes.ok || upData.uploadState === 'FAILURE') {
    throw new Error(`Chrome upload failed: ${JSON.stringify(upData)}`);
  }

  const pubRes = await fetch(
    `https://www.googleapis.com/chromewebstore/v1.1/items/${CHROME_EXTENSION_ID}/publish`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${tokenData.access_token}`,
        'x-goog-api-version': '2',
      },
    },
  );
  const pubData = await pubRes.json();
  if (!pubRes.ok) {
    throw new Error(`Chrome publish failed: ${JSON.stringify(pubData)}`);
  }
  console.log(`✓ [Chrome Web Store] Published successfully: ${JSON.stringify(pubData.status)}`);
  return true;
}

async function submitEdgeAddons() {
  const { EDGE_PRODUCT_ID, EDGE_CLIENT_ID, EDGE_API_KEY } = process.env;
  if (!EDGE_PRODUCT_ID || !EDGE_CLIENT_ID || !EDGE_API_KEY) {
    console.log(
      '⏭ [Microsoft Edge Add-ons] Skipped: set EDGE_PRODUCT_ID, EDGE_CLIENT_ID & EDGE_API_KEY in .env.submit',
    );
    return false;
  }

  console.log('\n[Microsoft Edge] Uploading downloads/insta-unfollow-edge-mv3.zip...');
  const zipBuf = readFileSync(join(ROOT, 'downloads', 'insta-unfollow-edge-mv3.zip'));
  const upRes = await fetch(
    `https://api.addons.microsoftedge.microsoft.com/v1/products/${EDGE_PRODUCT_ID}/submissions/draft/package`,
    {
      method: 'POST',
      headers: {
        Authorization: `ApiKey ${EDGE_API_KEY}`,
        'X-ClientID': EDGE_CLIENT_ID,
        'Content-Type': 'application/zip',
      },
      body: zipBuf,
    },
  );
  if (!upRes.ok) {
    throw new Error(`Edge package upload failed (${upRes.status}): ${await upRes.text()}`);
  }

  const pubRes = await fetch(
    `https://api.addons.microsoftedge.microsoft.com/v1/products/${EDGE_PRODUCT_ID}/submissions`,
    {
      method: 'POST',
      headers: {
        Authorization: `ApiKey ${EDGE_API_KEY}`,
        'X-ClientID': EDGE_CLIENT_ID,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ notes: 'Insta Unfollow v1.2.0 — open-source local update.' }),
    },
  );
  if (!pubRes.ok) {
    throw new Error(`Edge publish failed (${pubRes.status}): ${await pubRes.text()}`);
  }
  console.log('✓ [Microsoft Edge Add-ons] Submitted for review successfully!');
  return true;
}

async function main() {
  loadEnvSubmit();
  let submittedAny = false;
  submittedAny = (await submitFirefoxAmo()) || submittedAny;
  submittedAny = (await submitChromeWebStore()) || submittedAny;
  submittedAny = (await submitEdgeAddons()) || submittedAny;

  if (!submittedAny) {
    console.log(
      '\nNo store API credentials configured yet. Copy `.env.submit.example` -> `.env.submit`, paste your keys, and run `npm run submit:stores`, or upload manually in 2 minutes using `store-submission/LISTING_KIT.md`.',
    );
  }
}

main().catch((err) => {
  console.error('\n[STORE SUBMIT ERROR]', err);
  process.exit(1);
});
