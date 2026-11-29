/**
 * Insta Unfollow — Browser Toolbar Popup (Mission Control)
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import { render } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { DEFAULT_PREFERENCES, getMirrorSummary, getPreferences } from '../../core/db';
import { sendRuntimeMessage } from '../../core/ext-api';
import type { PopupStatusSummary, UserPreferences } from '../../core/types';
import { COPY } from '../../i18n/translations';
import { BrandMarkIcon, CoffeeIcon } from '../../ui/icons';
import { BUY_ME_A_COFFEE_URL } from '../../ui/QueueDock';
import { AUTHOR_WEBSITE_URL, GITHUB_REPO_URL } from '../../ui/StudioApp';
import { buildFontFacesCss, STUDIO_STYLES } from '../../ui/styles/studio-css';

function PopupApp() {
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [summary, setSummary] = useState<PopupStatusSummary | null>(null);

  const refresh = async () => {
    const [p, s] = await Promise.all([getPreferences(), getMirrorSummary()]);
    setPrefs(p);
    setSummary(s);
  };

  useEffect(() => {
    void refresh();
    const id = setInterval(() => void refresh(), 1200);
    return () => clearInterval(id);
  }, []);

  const copy = COPY[prefs.locale];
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

  const q = summary?.queue;
  const snap = summary?.lastSnapshotSummary;

  return (
    <div
      class="iu-theme-root"
      data-theme={resolvedTheme}
      style={{
        width: '360px',
        minHeight: '430px',
        background: 'var(--ground)',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div>
        {/* Header */}
        <header
          style={{
            height: '50px',
            padding: '0 16px',
            background: 'var(--surface)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
            <BrandMarkIcon size={22} />
            <strong style={{ fontSize: '14px', letterSpacing: '-0.02em' }}>{copy.brand}</strong>
          </div>

          {summary?.session?.username && (
            <span class="iu-session-badge">@{summary.session.username}</span>
          )}
        </header>

        {/* Content */}
        <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <button
            type="button"
            class="iu-btn iu-btn-primary"
            style={{ width: '100%' }}
            onClick={() => void handleOpenStudio()}
          >
            {summary?.session ? copy.popup.openStudio : copy.popup.goToInstagram}
          </button>

          {/* Active Queue Status if running/paused */}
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
                    gap: '12px',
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
                  {new Date(snap.createdAt).toLocaleString()} · {summary?.actionsLast24h ?? 0}{' '}
                  {copy.metrics.actions24h.toLowerCase()}
                </div>
              </>
            ) : (
              <div style={{ fontSize: '13px', color: 'var(--faint)', padding: '8px 0' }}>
                {copy.popup.noScanYet}
              </div>
            )}
          </div>

          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            class="iu-btn"
            style={{ width: '100%' }}
          >
            <CoffeeIcon />
            <span>{copy.coffee.button}</span>
          </a>
        </div>
      </div>

      {/* Footer Attribution */}
      <footer
        class="iu-footer"
        style={{ padding: '0 16px', fontSize: '11px', height: '36px', minHeight: '36px' }}
      >
        <a href={AUTHOR_WEBSITE_URL} target="_blank" rel="noopener noreferrer">
          Diego Oris · diegooris.ch
        </a>
        <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
          GitHub (GPL-3.0)
        </a>
      </footer>
    </div>
  );
}

const styleEl = document.createElement('style');
styleEl.textContent = buildFontFacesCss() + '\n' + STUDIO_STYLES;
document.head.appendChild(styleEl);

render(<PopupApp />, document.getElementById('app')!);
