/**
 * Insta Unfollow — Browser Toolbar Popup (4-Stage Onboarding & Mission Control)
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import { render } from 'preact';
import { useCallback, useEffect, useState } from 'preact/hooks';
import {
  DEFAULT_PREFERENCES,
  getMirrorSummary,
  getPreferences,
  savePreferences,
} from '../../core/db';
import { sendRuntimeMessage } from '../../core/ext-api';
import type { Locale, PopupStatusSummary, UserPreferences } from '../../core/types';
import { COPY, LOCALE_OPTIONS } from '../../i18n/translations';
import { BrandMarkIcon, CoffeeIcon } from '../../ui/icons';
import {
  ContextDetectionGate,
  StepProgressStrip,
  WelcomeLegalGate,
} from '../../ui/OnboardingGate';
import { BUY_ME_A_COFFEE_URL } from '../../ui/QueueDock';
import { AUTHOR_WEBSITE_URL, GITHUB_REPO_URL } from '../../ui/StudioApp';
import { buildFontFacesCss, STUDIO_STYLES } from '../../ui/styles/studio-css';

interface TabContextResult {
  ok?: boolean;
  isCurrentTabInstagram?: boolean;
  hasInstagramTab?: boolean;
  liveSession?: {
    isLoggedIn?: boolean;
    userId?: string | null;
    username?: string | null;
  } | null;
}

function PopupApp() {
  const [loaded, setLoaded] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [summary, setSummary] = useState<PopupStatusSummary | null>(null);
  const [tabCtx, setTabCtx] = useState<{
    isCurrentTabInstagram: boolean;
    isLoggedIn: boolean;
    username?: string | null;
  }>({
    isCurrentTabInstagram: false,
    isLoggedIn: false,
  });

  const refresh = useCallback(async () => {
    const [p, s, ctx] = await Promise.all([
      getPreferences(),
      getMirrorSummary(),
      sendRuntimeMessage<unknown, TabContextResult>({
        type: 'IU_POPUP_COMMAND',
        command: 'CHECK_TAB_CONTEXT',
      }),
    ]);

    setPrefs(p);
    setSummary(s);
    setTabCtx({
      isCurrentTabInstagram: Boolean(ctx?.isCurrentTabInstagram),
      isLoggedIn: Boolean(ctx?.liveSession?.isLoggedIn || (ctx?.isCurrentTabInstagram && s?.session?.userId)),
      username: ctx?.liveSession?.username ?? s?.session?.username,
    });
    setLoaded(true);
  }, []);

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 1500);
    return () => clearInterval(id);
  }, [refresh]);

  const updatePrefs = async (patch: Partial<UserPreferences>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    await savePreferences(next);
  };

  const copy = COPY[prefs.locale] || COPY.en;
  const resolvedTheme =
    prefs.theme === 'light'
      ? 'light'
      : prefs.theme === 'dark'
        ? 'dark'
        : window.matchMedia('(prefers-color-scheme: light)').matches
          ? 'light'
          : 'dark';

  const handleOpenStudio = async () => {
    await sendRuntimeMessage({ type: 'IU_POPUP_COMMAND', command: 'OPEN_STUDIO' });
    window.close();
  };

  const handleQueueCommand = async (command: 'PAUSE_QUEUE' | 'RESUME_QUEUE' | 'STOP_QUEUE') => {
    await sendRuntimeMessage({ type: 'IU_POPUP_COMMAND', command });
    setTimeout(() => void refresh(), 250);
  };

  const termsAccepted = Boolean(prefs.acceptedLegalAt);
  const q = summary?.queue;
  const snap = summary?.lastSnapshotSummary;

  if (!loaded) {
    return <div style={{ width: '380px', minHeight: '460px', background: '#000' }} />;
  }

  return (
    <div
      class="iu-theme-root"
      data-theme={resolvedTheme}
      style={{
        width: '380px',
        minHeight: '480px',
        background: 'var(--ground)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        {/* Header — Always displays Brand, 5-Language Switcher & Buy Me a Coffee */}
        <header
          style={{
            height: '52px',
            padding: '0 14px',
            background: 'var(--surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
            <BrandMarkIcon size={22} />
            <strong style={{ fontSize: '14px', letterSpacing: '-0.02em', whiteSpace: 'nowrap' }}>
              {copy.brand}
            </strong>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <a
              href={BUY_ME_A_COFFEE_URL}
              target="_blank"
              rel="noopener noreferrer"
              class="iu-btn-coffee"
              style={{ height: '28px', padding: '0 9px', fontSize: '11px' }}
            >
              <CoffeeIcon size={12} />
              <span>Coffee</span>
            </a>

            <select
              class="iu-select-compact"
              style={{ height: '28px', padding: '0 6px', fontSize: '11px' }}
              value={prefs.locale}
              aria-label="Language"
              onChange={(e) =>
                void updatePrefs({
                  locale: (e.currentTarget as HTMLSelectElement).value as Locale,
                })
              }
            >
              {LOCALE_OPTIONS.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </header>

        {/* Sequential 4-Stage Flow */}
        {!termsAccepted ? (
          /* STAGE 1: Welcome + Terms of Use & Privacy Policy */
          <WelcomeLegalGate
            copy={copy}
            compact={true}
            onAcceptLegal={() => void updatePrefs({ acceptedLegalAt: Date.now() })}
          />
        ) : !tabCtx.isCurrentTabInstagram ? (
          /* STAGE 2: Detect whether user is on Instagram */
          <ContextDetectionGate
            copy={copy}
            isOnInstagram={false}
            compact={true}
            onOpenInstagram={() => void handleOpenStudio()}
          />
        ) : !tabCtx.isLoggedIn ? (
          /* STAGE 3: On Instagram -> Detect whether user is logged in */
          <ContextDetectionGate
            copy={copy}
            isOnInstagram={true}
            compact={true}
            onRecheckLogin={() => void refresh()}
          />
        ) : (
          /* STAGE 4: Terms Accepted + On Instagram + Signed In -> Ready for Safe Scan */
          <div style={{ padding: '14px 16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <StepProgressStrip
              copy={copy}
              termsAccepted={true}
              isOnInstagram={true}
              isLoggedIn={true}
              compact={true}
            />

            {tabCtx.username && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span class="iu-session-badge">@{tabCtx.username}</span>
                <span class="iu-pill iu-pill-safe">{copy.onboarding.readyBadge}</span>
              </div>
            )}

            <button
              type="button"
              class="iu-btn iu-btn-primary"
              style={{ width: '100%' }}
              onClick={() => void handleOpenStudio()}
            >
              {copy.popup.openStudio}
            </button>

            {/* Active Queue Controls if running */}
            {q && q.status !== 'completed' && (
              <div class="iu-ledger-card" style={{ padding: '12px 14px', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '12px', fontWeight: 600 }}>{copy.popup.activeQueue}</span>
                  <span class="iu-mono" style={{ fontSize: '12px', color: 'var(--muted)' }}>
                    {q.processed}/{q.total}
                  </span>
                </div>

                {q.currentUsername && (
                  <div class="iu-mono" style={{ fontSize: '12px', color: 'var(--faint)' }}>
                    @{q.currentUsername}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                  {(q.status === 'running' || q.status === 'cooldown_batch') && (
                    <button
                      type="button"
                      class="iu-btn iu-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => void handleQueueCommand('PAUSE_QUEUE')}
                    >
                      {copy.queue.pauseBtn}
                    </button>
                  )}
                  {(q.status === 'paused' || q.status === 'circuit_broken') && (
                    <button
                      type="button"
                      class="iu-btn iu-btn-sm iu-btn-primary"
                      style={{ flex: 1 }}
                      onClick={() => void handleQueueCommand('RESUME_QUEUE')}
                    >
                      {copy.queue.resumeBtn}
                    </button>
                  )}
                  <button
                    type="button"
                    class="iu-btn iu-btn-sm iu-btn-danger"
                    onClick={() => void handleQueueCommand('STOP_QUEUE')}
                  >
                    {copy.queue.stopBtn}
                  </button>
                </div>
              </div>
            )}

            {/* Latest Snapshot Summary */}
            <div class="iu-ledger-card" style={{ padding: '14px' }}>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>{copy.popup.lastScan}</div>

              {snap ? (
                <>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: '10px',
                      marginTop: '4px',
                    }}
                  >
                    <div>
                      <div class="iu-kpi-label">{copy.metrics.following}</div>
                      <div class="iu-kpi-val" style={{ fontSize: '20px' }}>
                        {snap.followingCount.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div class="iu-kpi-label">{copy.metrics.followers}</div>
                      <div class="iu-kpi-val" style={{ fontSize: '20px' }}>
                        {snap.followersCount.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div class="iu-kpi-label">{copy.metrics.nonFollowers}</div>
                      <div class="iu-kpi-val iu-kpi-val-danger" style={{ fontSize: '20px' }}>
                        {snap.nonFollowersCount.toLocaleString()}
                      </div>
                    </div>
                    <div>
                      <div class="iu-kpi-label">{copy.metrics.whitelisted}</div>
                      <div class="iu-kpi-val" style={{ fontSize: '20px' }}>
                        {snap.whitelistedCount.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--faint)', marginTop: '4px' }}>
                    {new Date(snap.createdAt).toLocaleString()}
                  </div>
                </>
              ) : (
                <div style={{ fontSize: '13px', color: 'var(--faint)', padding: '6px 0' }}>
                  {copy.popup.noScanYet}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Persistent Buy Me a Coffee + Authorship Footer */}
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ padding: '0 16px 10px 16px' }}>
          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            class="iu-btn-coffee"
            style={{ width: '100%', height: '34px', justifyContent: 'center', fontSize: '12px' }}
          >
            <CoffeeIcon size={14} />
            <span>{copy.coffee.button} — buymeacoffee.com/diegooris</span>
          </a>
        </div>

        <footer
          class="iu-footer"
          style={{ padding: '0 16px', fontSize: '11px', height: '34px', minHeight: '34px' }}
        >
          <a href={AUTHOR_WEBSITE_URL} target="_blank" rel="noopener noreferrer">
            Diego Oris · diegooris.ch
          </a>
          <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
            GitHub (GPL-3.0)
          </a>
        </footer>
      </div>
    </div>
  );
}

const styleEl = document.createElement('style');
styleEl.textContent = buildFontFacesCss() + '\n' + STUDIO_STYLES;
document.head.appendChild(styleEl);

render(<PopupApp />, document.getElementById('app')!);
