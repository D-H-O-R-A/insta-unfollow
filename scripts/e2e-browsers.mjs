#!/usr/bin/env node
/**
 * Insta Unfollow — Isolated Multi-Browser Installation & Runtime E2E Test Suite
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Tests each browser package separately in isolated temporary environments:
 * 1. Google Chrome 155 native `--pack-extension` verification (Chrome, Edge, Opera zips)
 * 2. Chromium (`chrome-mv3`) full 4-stage interactive E2E (Terms -> Domain -> Login -> Scan/Filters/Unfollow/RemoveFollower + 5 locales + Buy Me a Coffee)
 * 3. Microsoft Edge (`edge-mv3`) isolated installation & runtime verification
 * 4. Opera (`opera-mv3`) isolated installation & runtime verification
 * 5. Mozilla Firefox 158 (`/usr/bin/firefox`) real `.xpi` installation via Marionette + Gecko popup rendering
 */

import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DOWNLOADS = join(ROOT, 'downloads');

function findPlaywrightChromiumExecutable() {
  const cacheRoot = join(process.env.HOME || '/home/diegooris', '.cache', 'ms-playwright');
  if (existsSync(cacheRoot)) {
    const dirs = readdirSync(cacheRoot).filter((d) => d.startsWith('chromium-'));
    for (const d of dirs.sort().reverse()) {
      const candidate = join(cacheRoot, d, 'chrome-linux64', 'chrome');
      if (existsSync(candidate)) return candidate;
      const candidateLegacy = join(cacheRoot, d, 'chrome-linux', 'chrome');
      if (existsSync(candidateLegacy)) return candidateLegacy;
    }
  }
  return '/usr/bin/google-chrome';
}

function unzipArchive(zipPath, destDir) {
  mkdirSync(destDir, { recursive: true });
  execFileSync(
    'python3',
    [
      '-c',
      'import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])',
      zipPath,
      destDir,
    ],
    { stdio: 'inherit' },
  );
}

// ---------------------------------------------------------------------------
// 1. Google Chrome 155 Native C++ Extension Packager Validation
// ---------------------------------------------------------------------------
async function testGoogleChromeNativePackager(workRoot) {
  console.log('\n[1/5] Testing Google Chrome 155 native --pack-extension validator...');
  const zips = [
    ['chrome', 'insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip'],
    ['edge', 'insta-unfollow-edge-mv3.zip'],
    ['opera', 'insta-unfollow-opera-mv3.zip'],
  ];

  for (const [label, zipName] of zips) {
    const extDir = join(workRoot, `pack_${label}`);
    unzipArchive(join(DOWNLOADS, zipName), extDir);

    const out = execFileSync(
      '/usr/bin/google-chrome',
      [
        '--headless=new',
        `--user-data-dir=${join(workRoot, `chrome_pack_profile_${label}`)}`,
        `--pack-extension=${extDir}`,
        '--no-message-box',
      ],
      { encoding: 'utf8' },
    );

    const crxPath = `${extDir}.crx`;
    assert.ok(existsSync(crxPath), `Chrome failed to generate .crx for ${label}: ${out}`);
    console.log(`  ✓ Google Chrome 155 validated & packed ${zipName} -> .crx cleanly`);
  }
}

// ---------------------------------------------------------------------------
// 2. Full Interactive E2E in Isolated Chromium (`chrome-mv3` zip)
// ---------------------------------------------------------------------------
async function testChromiumFullInteractiveFlow(workRoot, executablePath) {
  console.log('\n[2/5] Testing Chrome/Brave/Vivaldi/Arc MV3 package (Full 4-Stage E2E)...');
  const extDir = join(workRoot, 'unpacked_chrome');
  const profileDir = join(workRoot, 'profile_chrome');
  unzipArchive(join(DOWNLOADS, 'insta-unfollow-chrome-brave-vivaldi-arc-mv3.zip'), extDir);

  const context = await chromium.launchPersistentContext(profileDir, {
    executablePath,
    headless: true,
    args: [
      '--headless=new',
      `--disable-extensions-except=${extDir}`,
      `--load-extension=${extDir}`,
      '--no-sandbox',
    ],
  });

  try {
    let [sw] = context.serviceWorkers();
    if (!sw) {
      sw = await context.waitForEvent('serviceworker', { timeout: 10000 });
    }
    const extensionId = sw.url().split('/')[2];
    assert.ok(extensionId, 'Extension ID must be assigned by Chromium');
    console.log(`  ✓ Service Worker active: chrome-extension://${extensionId}/background.js`);

    // Mock https://www.instagram.com/* in this isolated test browser so zero real network is hit
    const destroyedIds = [];
    const removedFollowerIds = [];

    await context.route('https://www.instagram.com/**', async (route) => {
      const url = new URL(route.request().url());
      const path = url.pathname;

      if (path === '/' || path === '') {
        await route.fulfill({
          status: 200,
          contentType: 'text/html; charset=utf-8',
          body: `<!doctype html>
            <html class="_aa4d" style="color-scheme: dark">
              <head><title>Instagram</title></head>
              <body style="background:#000;color:#fff">
                <div style="width:220px">
                  <div><div><a href="/">Home</a></div><div>Search</div><div>Explore</div></div>
                </div>
                <script type="application/json">{"PolarisViewer":{"username":"test.account","full_name":"Test User"}}</script>
              </body>
            </html>`,
        });
        return;
      }

      if (path.startsWith('/api/v1/users/') && path.endsWith('/info/')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            status: 'ok',
            user: {
              username: 'test.account',
              full_name: 'Test Account',
              follower_count: 2,
              following_count: 3,
            },
          }),
        });
        return;
      }

      if (path.includes('/api/v1/friendships/') && path.endsWith('/followers/')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            status: 'ok',
            has_more: false,
            next_max_id: null,
            users: [
              {
                pk: '101',
                username: 'mutual_friend',
                full_name: 'Mutual Friend',
                is_verified: false,
                is_private: false,
                has_anonymous_profile_picture: false,
                latest_reel_media: 1700000100,
              },
              {
                pk: '102',
                username: 'spam_follower',
                full_name: '',
                is_verified: false,
                is_private: true,
                has_anonymous_profile_picture: true,
                latest_reel_media: 0,
              },
            ],
          }),
        });
        return;
      }

      if (path.includes('/api/v1/friendships/') && path.endsWith('/following/')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            status: 'ok',
            has_more: false,
            next_max_id: null,
            users: [
              {
                pk: '101',
                username: 'mutual_friend',
                full_name: 'Mutual Friend',
                is_verified: false,
                is_private: false,
                has_anonymous_profile_picture: false,
                latest_reel_media: 1700000100,
              },
              {
                pk: '201',
                username: 'matheus_stylized',
                full_name: 'Mᴀᴛʜᴇᴜs Hᴇɴʀɪǫᴜᴇ',
                is_verified: false,
                is_private: false,
                has_anonymous_profile_picture: false,
                latest_reel_media: 0,
              },
              {
                pk: '202',
                username: 'verified_artist',
                full_name: 'Verified Artist',
                is_verified: true,
                is_private: false,
                has_anonymous_profile_picture: false,
                latest_reel_media: 1700000500,
              },
            ],
          }),
        });
        return;
      }

      if (path.startsWith('/api/v1/friendships/destroy/')) {
        const id = path.split('/').filter(Boolean).pop();
        destroyedIds.push(id);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'ok', friendship_status: { following: false } }),
        });
        return;
      }

      if (path.startsWith('/api/v1/friendships/remove_follower/')) {
        const id = path.split('/').filter(Boolean).pop();
        removedFollowerIds.push(id);
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ status: 'ok', friendship_status: { followed_by: false } }),
        });
        return;
      }

      await route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":"ok"}' });
    });

    // Open Popup and test Stage 1 (Welcome + Terms & Privacy + 5 Languages + Buy Me a Coffee)
    const popupPage = await context.newPage();
    await popupPage.goto(`chrome-extension://${extensionId}/popup.html`);
    await popupPage.waitForSelector('.iu-gate-card');

    // Verify Buy Me a Coffee is visible immediately on Welcome screen
    const coffeeHref = await popupPage.getAttribute('a.iu-btn-coffee', 'href');
    assert.equal(coffeeHref, 'https://buymeacoffee.com/diegooris');

    // Test switching across all 5 languages live in the Popup
    const langExpectations = [
      ['en', 'Welcome to Insta Unfollow'],
      ['es', 'Bienvenido a Insta Unfollow'],
      ['zh_CN', '欢迎使用 Insta Unfollow'],
      ['ru', 'Добро пожаловать в Insta Unfollow'],
      ['pt_BR', 'Bem-vindo ao Insta Unfollow'],
    ];
    for (const [code, expectedTitle] of langExpectations) {
      await popupPage.selectOption('header select.iu-select-compact', code);
      await popupPage.waitForFunction(
        (txt) => document.body.textContent?.includes(txt),
        expectedTitle,
      );
    }
    console.log('  ✓ All 5 languages (EN, ES, ZH-CN, RU, PT-BR) rendered & verified in Popup');

    // Verify Continue button is disabled before checking consent
    const continueBtn = popupPage.locator('.iu-gate-card button.iu-btn-primary');
    assert.equal(await continueBtn.isDisabled(), true);
    await popupPage.check('.iu-agree-row input[type="checkbox"]');
    assert.equal(await continueBtn.isDisabled(), false);
    await continueBtn.click();

    // Stage 2: Not on Instagram yet
    await popupPage.waitForFunction(() =>
      document.body.textContent?.includes('Abra o Instagram para continuar'),
    );
    console.log('  ✓ Stage 1 (Terms consent) -> Stage 2 (Not on Instagram) verified');

    // Open Instagram tab (Initially NOT logged in -> Stage 3)
    const igPage = await context.newPage();
    await igPage.goto('https://www.instagram.com/');
    await igPage.waitForSelector('#insta-unfollow-nav-trigger');
    await igPage.click('#insta-unfollow-nav-trigger');

    // Inside Shadow DOM: verify Stage 3 ("Faça login na sua conta")
    await igPage.waitForFunction(() => {
      const host = document.getElementById('insta-unfollow-studio-host');
      return host?.shadowRoot?.textContent?.includes('Faça login na sua conta');
    });
    console.log('  ✓ Stage 3 (Instagram domain detected, awaiting login) verified in Shadow DOM');

    // Inject mock login cookies -> verify automatic unlock to Stage 4!
    await context.addCookies([
      { name: 'ds_user_id', value: '777000111', domain: 'www.instagram.com', path: '/' },
      { name: 'csrftoken', value: 'csrf_e2e_token', domain: 'www.instagram.com', path: '/' },
    ]);

    await igPage.waitForFunction(
      () => {
        const host = document.getElementById('insta-unfollow-studio-host');
        return host?.shadowRoot?.textContent?.includes('Passo 1 de 5');
      },
      null,
      { timeout: 6000 },
    );
    console.log('  ✓ Stage 3.5 (First-time Interactive Step-by-Step Walkthrough) auto-opened after login');

    // Navigate to Step 3 (Protect interactive demo), test Protect click, then click Skip Tutorial
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      const dots = shadow.querySelectorAll('.iu-tour-dot');
      dots[2].click(); // Step 3: Protect demo
    });
    await igPage.waitForFunction(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow?.textContent?.includes('@amigo.proximo');
    });
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelector('.iu-tour-demo-box .iu-row-actions button').click();
    });
    await igPage.waitForFunction(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow?.textContent?.includes('Conta blindada!');
    });

    // Click Skip Tutorial button to enter main Studio
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelector('.iu-gate-wrap button.iu-btn-ghost').click();
    });

    await igPage.waitForFunction(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow?.textContent?.includes('Sessão verificada');
    });

    // Verify Info / Guia tab renders reference explanations
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      const tabs = shadow.querySelectorAll('nav.iu-tabs button.iu-tab');
      tabs[tabs.length - 1].click(); // Info / Guia tab
    });
    await igPage.waitForFunction(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow?.textContent?.includes('Guia completo de botões e funções');
    });
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelectorAll('nav.iu-tabs button.iu-tab')[0].click(); // Back to non_followers
    });
    console.log('  ✓ Stage 4 (Interactive Protect Demo, Skip Button, Info Tab & Safe Scan unlocked) verified');

    // Trigger Gradual Safe Scan inside Shadow DOM
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      const primaryBtn = shadow.querySelector('.iu-hero-row .iu-btn-primary');
      primaryBtn.click();
    });

    await igPage.waitForFunction(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow?.textContent?.includes('@matheus_stylized');
    });

    // Verify @verified_artist is hidden by default ("Ocultar verificados"), leaving only @matheus_stylized (1 visible)
    const visibleBeforeSearch = await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow.querySelectorAll('.iu-row').length;
    });
    assert.equal(visibleBeforeSearch, 1, 'Verified non-follower should be hidden by default filter');

    // Verify Unicode small-caps search ("matheus" matches "Mᴀᴛʜᴇᴜs Hᴇɴʀɪǫᴜᴇ")
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      const input = shadow.querySelector('input.iu-input');
      input.value = 'matheus';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });

    // Select @matheus_stylized and execute Safe Queue Unfollow
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelector('.iu-row input.iu-checkbox').click();
    });
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelector('.iu-dock .iu-btn-primary').click();
    });
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelector('.iu-dock .iu-btn-danger').click();
    });

    // Wait for POST /api/v1/friendships/destroy/201/ to fire and completion bar to render
    await igPage.waitForFunction(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow?.textContent?.includes('Fila concluída com sucesso');
    });
    assert.deepEqual(destroyedIds, ['201'], 'Expected POST /friendships/destroy/201/ to be called');

    // Dismiss completed bar, switch to Seguidores tab, and verify Remove Follower (POST /friendships/remove_follower/102/)
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelector('.iu-dock button.iu-btn')?.click();
      // Reset search filter
      const input = shadow.querySelector('input.iu-input');
      input.value = '';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      // Click "Seguidores" tab (2nd tab)
      shadow.querySelectorAll('nav.iu-tabs button.iu-tab')[1].click();
    });

    await igPage.waitForFunction(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow?.textContent?.includes('@spam_follower');
    });

    // Filter by "Sem foto de perfil" (no_avatar) -> isolates @spam_follower
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      const selects = shadow.querySelectorAll('.iu-toolbar select.iu-select-compact');
      const avatarSelect = selects[2];
      avatarSelect.value = 'no_avatar';
      avatarSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });

    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelector('.iu-row input.iu-checkbox').click();
    });
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelector('.iu-dock .iu-btn-danger').click();
    });
    await igPage.evaluate(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      shadow.querySelectorAll('.iu-dock button')[1].click();
    });

    await igPage.waitForFunction(() => {
      const shadow = document.getElementById('insta-unfollow-studio-host').shadowRoot;
      return shadow?.textContent?.includes('Fila concluída com sucesso');
    });
    assert.deepEqual(
      removedFollowerIds,
      ['102'],
      'Expected POST /friendships/remove_follower/102/ to be called',
    );
    console.log(
      '  ✓ Gradual Scan, API Filters (Verified + No-Avatar), Unfollow & Remove Follower verified end-to-end',
    );
  } finally {
    await context.close();
  }
}

// ---------------------------------------------------------------------------
// 3 & 4. Isolated Installation Tests for Edge (`edge-mv3`) and Opera (`opera-mv3`)
// ---------------------------------------------------------------------------
async function testChromiumVariantInstall(workRoot, executablePath, label, zipFile) {
  console.log(`\n[${label === 'edge' ? '3' : '4'}/5] Testing ${label.toUpperCase()} package isolated installation (${zipFile})...`);
  const extDir = join(workRoot, `unpacked_${label}`);
  const profileDir = join(workRoot, `profile_${label}`);
  unzipArchive(join(DOWNLOADS, zipFile), extDir);

  const context = await chromium.launchPersistentContext(profileDir, {
    executablePath,
    headless: true,
    args: [
      '--headless=new',
      `--disable-extensions-except=${extDir}`,
      `--load-extension=${extDir}`,
      '--no-sandbox',
    ],
  });

  try {
    let [sw] = context.serviceWorkers();
    if (!sw) {
      sw = await context.waitForEvent('serviceworker', { timeout: 10000 });
    }
    const extensionId = sw.url().split('/')[2];
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(`chrome-extension://${extensionId}/popup.html`);
    await page.waitForSelector('.iu-gate-card');
    const hasCoffee = await page.isVisible('a.iu-btn-coffee');
    assert.equal(hasCoffee, true, `${label}: Buy Me a Coffee button must be visible`);
    assert.equal(errors.length, 0, `${label}: Popup had runtime errors: ${errors.join('; ')}`);
    console.log(`  ✓ ${label.toUpperCase()} package installed cleanly, Service Worker & Popup verified`);
  } finally {
    await context.close();
  }
}

// ---------------------------------------------------------------------------
// 5. Real Mozilla Firefox 158.0 `.xpi` Installation via Marionette Protocol
// ---------------------------------------------------------------------------
class MarionetteClient {
  constructor(port) {
    this.port = port;
    this.msgId = 1;
    this.buffer = Buffer.alloc(0);
    this.pending = new Map();
  }

  async connect() {
    this.socket = net.createConnection({ host: '127.0.0.1', port: this.port });
    await new Promise((resolve, reject) => {
      let greeted = false;
      this.socket.on('error', reject);
      this.socket.on('data', (chunk) => {
        this.buffer = Buffer.concat([this.buffer, chunk]);
        while (true) {
          const colonIdx = this.buffer.indexOf(58); // ':'
          if (colonIdx === -1) break;
          const byteLen = parseInt(this.buffer.subarray(0, colonIdx).toString('ascii'), 10);
          if (this.buffer.length < colonIdx + 1 + byteLen) break;
          const payloadBuf = this.buffer.subarray(colonIdx + 1, colonIdx + 1 + byteLen);
          this.buffer = this.buffer.subarray(colonIdx + 1 + byteLen);
          const parsed = JSON.parse(payloadBuf.toString('utf8'));

          if (!greeted && parsed.applicationType === 'gecko') {
            greeted = true;
            resolve(parsed);
          } else if (Array.isArray(parsed) && parsed[0] === 1) {
            const [, id, err, res] = parsed;
            const waiter = this.pending.get(id);
            if (waiter) {
              this.pending.delete(id);
              if (err) waiter.reject(new Error(JSON.stringify(err)));
              else waiter.resolve(res);
            }
          }
        }
      });
    });
  }

  send(command, params = {}) {
    const id = this.msgId++;
    const payload = JSON.stringify([0, id, command, params]);
    const byteLen = Buffer.byteLength(payload, 'utf8');
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.socket.write(`${byteLen}:${payload}`);
    });
  }

  close() {
    this.socket?.destroy();
  }
}

async function getFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address();
      const port = typeof addr === 'object' && addr ? addr.port : 2828;
      srv.close(() => resolve(port));
    });
    srv.on('error', reject);
  });
}

async function testRealFirefoxXpiInstallation(workRoot) {
  console.log('\n[5/5] Testing real Mozilla Firefox 158.0 isolated `.xpi` installation...');
  const fxProfile = join(workRoot, 'firefox_profile');
  mkdirSync(fxProfile, { recursive: true });
  const port = await getFreePort();

  writeFileSync(
    join(fxProfile, 'user.js'),
    [
      `user_pref("marionette.port", ${port});`,
      'user_pref("xpinstall.signatures.required", false);',
      'user_pref("extensions.autoDisableScopes", 0);',
      'user_pref("datareporting.policy.dataSubmissionEnabled", false);',
      'user_pref("browser.shell.checkDefaultBrowser", false);',
    ].join('\n'),
    'utf8',
  );

  const fxProc = spawn(
    '/usr/bin/firefox',
    ['--headless', '--no-remote', '-remote-allow-system-access', '-profile', fxProfile, '-marionette'],
    { stdio: ['ignore', 'pipe', 'pipe'] },
  );

  let client = null;
  try {
    // Wait for Marionette TCP port to accept connections
    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline) {
      try {
        client = new MarionetteClient(port);
        await client.connect();
        break;
      } catch {
        await new Promise((r) => setTimeout(r, 350));
      }
    }
    assert.ok(client, 'Failed to connect to Firefox Marionette server');

    await client.send('WebDriver:NewSession', {});

    const xpiPath = join(DOWNLOADS, 'insta-unfollow-firefox-desktop-android.xpi');
    const installRes = await client.send('Addon:Install', {
      path: xpiPath,
      temporary: true,
    });

    const addonId = installRes?.value ?? installRes;
    assert.equal(
      addonId,
      'insta-unfollow@diegooris.ch',
      `Unexpected Firefox addon ID: ${JSON.stringify(installRes)}`,
    );
    console.log(`  ✓ Firefox 158 installed .xpi cleanly with ID: ${addonId}`);

    // Retrieve internal moz-extension://<uuid> assigned by Firefox
    await client.send('Marionette:SetContext', { value: 'chrome' });
    const uuidRes = await client.send('WebDriver:ExecuteScript', {
      script: `
        const raw = Services.prefs.getStringPref("extensions.webextensions.uuids", "{}");
        const map = JSON.parse(raw);
        return map["insta-unfollow@diegooris.ch"] || null;
      `,
      args: [],
    });
    const mozUuid = uuidRes?.value;
    assert.ok(mozUuid, 'Firefox must assign an internal moz-extension UUID');

    await client.send('Marionette:SetContext', { value: 'content' });
    await client.send('WebDriver:Navigate', {
      url: `moz-extension://${mozUuid}/popup.html`,
    });

    // Wait until Preact mounts the Welcome & Legal Consent gate inside real Gecko
    let popupRendered = false;
    let hasCoffeeBtn = false;
    for (let attempt = 0; attempt < 25; attempt++) {
      const checkRes = await client.send('WebDriver:ExecuteScript', {
        script: `
          const card = document.querySelector('.iu-gate-card');
          const coffee = document.querySelector('a.iu-btn-coffee');
          return {
            ready: Boolean(card && card.textContent.length > 20),
            coffeeHref: coffee ? coffee.getAttribute('href') : null,
            titleText: card ? card.querySelector('h2')?.textContent : null
          };
        `,
        args: [],
      });
      const val = checkRes?.value;
      if (val?.ready) {
        popupRendered = true;
        hasCoffeeBtn = val.coffeeHref === 'https://buymeacoffee.com/diegooris';
        console.log(
          `  ✓ Firefox Gecko rendered moz-extension://${mozUuid}/popup.html ("${val.titleText}")`,
        );
        break;
      }
      await new Promise((r) => setTimeout(r, 300));
    }

    assert.equal(popupRendered, true, 'Firefox popup failed to render Welcome gate');
    assert.equal(hasCoffeeBtn, true, 'Firefox popup missing Buy Me a Coffee link');
  } finally {
    client?.close();
    fxProc.kill('SIGKILL');
  }
}

async function main() {
  const workRoot = mkdtempSync(join(tmpdir(), 'iu-multi-browser-e2e-'));
  const chromiumExec = findPlaywrightChromiumExecutable();
  console.log(`Using isolated test workspace: ${workRoot}`);
  console.log(`Chromium test binary: ${chromiumExec}`);

  try {
    await testGoogleChromeNativePackager(workRoot);
    await testChromiumFullInteractiveFlow(workRoot, chromiumExec);
    await testChromiumVariantInstall(
      workRoot,
      chromiumExec,
      'edge',
      'insta-unfollow-edge-mv3.zip',
    );
    await testChromiumVariantInstall(
      workRoot,
      chromiumExec,
      'opera',
      'insta-unfollow-opera-mv3.zip',
    );
    await testRealFirefoxXpiInstallation(workRoot);

    console.log('\n==============================================================');
    console.log('ALL 5 ISOLATED BROWSER INSTALLATION & E2E TESTS PASSED (100%)!');
    console.log('==============================================================');
  } finally {
    rmSync(workRoot, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('\n[E2E FAILURE]', err);
  process.exit(1);
});
