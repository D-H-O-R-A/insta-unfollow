/**
 * Insta Unfollow — Safety Settings & Local Audit History Views
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import { SAFETY_PRESETS } from '../core/queue-engine';
import type {
  AuditLogEntry,
  IgUser,
  QueueConfig,
  SafetyPreset,
  ScanSpeedMode,
} from '../core/types';
import type { TranslationSchema } from '../i18n/translations';
import { ExternalIcon } from './icons';

interface SettingsViewProps {
  copy: TranslationSchema;
  scanSpeed: ScanSpeedMode;
  config: QueueConfig;
  onChangeScanSpeed: (mode: ScanSpeedMode) => void;
  onChange: (next: QueueConfig) => void;
  onReviewLegal: () => void;
}

export function SettingsView({
  copy,
  scanSpeed,
  config,
  onChangeScanSpeed,
  onChange,
  onReviewLegal,
}: SettingsViewProps) {
  const handlePresetChange = (preset: SafetyPreset) => {
    if (preset === 'custom') {
      onChange({ ...config, preset: 'custom' });
      return;
    }
    const base = SAFETY_PRESETS[preset];
    onChange({
      ...config,
      preset,
      ...base,
    });
  };

  return (
    <div class="iu-scroll-pane">
      {/* Gradual List Scan Cadence */}
      <div class="iu-settings-row">
        <div>
          <div style={{ fontWeight: 500, fontSize: '15px', marginBottom: '4px' }}>
            {copy.settings.scanSectionTitle}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
            {copy.settings.scanSectionDesc}
          </div>
        </div>

        <div class="iu-settings-panel">
          <div class="iu-field">
            <select
              value={scanSpeed}
              onChange={(e) =>
                onChangeScanSpeed(
                  (e.currentTarget as HTMLSelectElement).value as ScanSpeedMode,
                )
              }
            >
              <option value="gradual">{copy.scan.gradualMode}</option>
              <option value="standard">{copy.scan.standardMode}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Removal Queue Cadence */}
      <div class="iu-settings-row">
        <div>
          <div style={{ fontWeight: 500, fontSize: '15px', marginBottom: '4px' }}>
            {copy.settings.presetLabel}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{copy.settings.presetDesc}</div>
        </div>

        <div class="iu-settings-panel">
          <div class="iu-field">
            <select
              value={config.preset}
              onChange={(e) =>
                handlePresetChange((e.currentTarget as HTMLSelectElement).value as SafetyPreset)
              }
            >
              <option value="conservative">{copy.settings.conservative}</option>
              <option value="balanced">{copy.settings.balanced}</option>
              <option value="custom">{copy.settings.custom}</option>
            </select>
          </div>

          <div class="iu-field-grid">
            <div class="iu-field">
              <label>{copy.settings.minDelay}</label>
              <input
                type="number"
                min={2500}
                step={500}
                value={config.minDelayMs}
                onInput={(e) => {
                  const val = Math.max(2500, Number((e.currentTarget as HTMLInputElement).value));
                  onChange({ ...config, preset: 'custom', minDelayMs: val });
                }}
              />
            </div>

            <div class="iu-field">
              <label>{copy.settings.maxDelay}</label>
              <input
                type="number"
                min={3500}
                step={500}
                value={config.maxDelayMs}
                onInput={(e) => {
                  const val = Math.max(
                    config.minDelayMs + 500,
                    Number((e.currentTarget as HTMLInputElement).value),
                  );
                  onChange({ ...config, preset: 'custom', maxDelayMs: val });
                }}
              />
            </div>

            <div class="iu-field">
              <label>{copy.settings.batchSize}</label>
              <input
                type="number"
                min={5}
                max={100}
                value={config.batchSize}
                onInput={(e) => {
                  const val = Math.max(5, Number((e.currentTarget as HTMLInputElement).value));
                  onChange({ ...config, preset: 'custom', batchSize: val });
                }}
              />
            </div>

            <div class="iu-field">
              <label>{copy.settings.batchPause}</label>
              <input
                type="number"
                min={30}
                max={900}
                value={Math.round(config.batchPauseMinMs / 1000)}
                onInput={(e) => {
                  const sec = Math.max(30, Number((e.currentTarget as HTMLInputElement).value));
                  onChange({
                    ...config,
                    preset: 'custom',
                    batchPauseMinMs: sec * 1000,
                    batchPauseMaxMs: Math.round(sec * 1.4) * 1000,
                  });
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Automatic Shields */}
      <div class="iu-settings-row">
        <div>
          <div style={{ fontWeight: 500, fontSize: '15px', marginBottom: '4px' }}>
            {copy.settings.autoShieldsTitle}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--muted)' }}>
            {copy.settings.autoShieldsDesc}
          </div>
        </div>

        <div class="iu-settings-panel">
          <label class="iu-toggle-row" style={{ cursor: 'pointer' }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: '13px' }}>
                {copy.settings.protectVerifiedLabel}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                {copy.settings.protectVerifiedDesc}
              </div>
            </div>
            <input
              type="checkbox"
              class="iu-checkbox"
              checked={config.protectVerified}
              onChange={(e) =>
                onChange({
                  ...config,
                  protectVerified: (e.currentTarget as HTMLInputElement).checked,
                })
              }
            />
          </label>

          <label class="iu-toggle-row" style={{ cursor: 'pointer' }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: '13px' }}>
                {copy.settings.protectFavoritesLabel}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                {copy.settings.protectFavoritesDesc}
              </div>
            </div>
            <input
              type="checkbox"
              class="iu-checkbox"
              checked={config.protectFavorites}
              onChange={(e) =>
                onChange({
                  ...config,
                  protectFavorites: (e.currentTarget as HTMLInputElement).checked,
                })
              }
            />
          </label>

          <label class="iu-toggle-row" style={{ cursor: 'pointer' }}>
            <div>
              <div style={{ fontWeight: 500, fontSize: '13px' }}>{copy.settings.dryRunLabel}</div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                {copy.settings.dryRunDesc}
              </div>
            </div>
            <input
              type="checkbox"
              class="iu-checkbox"
              checked={config.dryRun}
              onChange={(e) =>
                onChange({
                  ...config,
                  dryRun: (e.currentTarget as HTMLInputElement).checked,
                })
              }
            />
          </label>
        </div>
      </div>

      {/* Privacy & Legal */}
      <div class="iu-settings-row">
        <div>
          <div style={{ fontWeight: 500, fontSize: '15px', marginBottom: '4px' }}>
            {copy.settings.privacyTitle}
          </div>
          <div style={{ fontSize: '13px', color: 'var(--muted)' }}>{copy.settings.privacyBody}</div>
        </div>

        <div class="iu-settings-panel">
          <div style={{ fontSize: '13px', color: 'var(--muted)', lineHeight: 1.55 }}>
            <strong style={{ color: 'var(--text)' }}>Insta Unfollow v1.1.0</strong>
            <br />
            Copyright © 2026{' '}
            <a
              href="https://diegooris.ch"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--text)' }}
            >
              Diego Oris (diegooris.ch)
            </a>{' '}
            · GNU GPL-3.0
          </div>
          <div>
            <button type="button" class="iu-btn iu-btn-sm" onClick={onReviewLegal}>
              {copy.settings.reviewTermsBtn}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface HistoryViewProps {
  copy: TranslationSchema;
  logs: AuditLogEntry[];
  onFollowBackSingle: (user: IgUser) => void;
}

export function HistoryView({ copy, logs, onFollowBackSingle }: HistoryViewProps) {
  if (logs.length === 0) {
    return (
      <div class="iu-empty">
        <h2>{copy.history.emptyTitle}</h2>
        <p>{copy.history.emptyBody}</p>
      </div>
    );
  }

  return (
    <div class="iu-list-viewport">
      {logs.map((entry) => {
        const dt = new Date(entry.timestamp).toLocaleString();
        const actionLabel =
          entry.action === 'unfollow'
            ? copy.history.actionUnfollow
            : entry.action === 'remove_follower'
              ? copy.history.actionRemoveFollower
              : copy.history.actionFollow;

        return (
          <div
            key={entry.id}
            class="iu-row"
            style={{
              gridTemplateColumns: 'minmax(160px, 1.3fr) minmax(120px, 1fr) minmax(130px, 1fr) auto',
            }}
          >
            <div class="iu-user-main">
              <a
                href={`https://www.instagram.com/${encodeURIComponent(entry.targetUser.username)}/`}
                target="_blank"
                rel="noopener noreferrer"
                class="iu-username"
              >
                @{entry.targetUser.username}
              </a>
              <span class="iu-fullname">{entry.targetUser.fullName}</span>
            </div>

            <div class="iu-tags">
              <span class={entry.success ? 'iu-pill iu-pill-safe' : 'iu-pill iu-pill-danger'}>
                {actionLabel}
              </span>
              {entry.dryRun && <span class="iu-pill iu-pill-warn">{copy.queue.dryRunTag}</span>}
            </div>

            <span class="iu-mono" style={{ fontSize: '11px', color: 'var(--faint)' }}>
              {dt}
            </span>

            <div class="iu-row-actions">
              {entry.action === 'unfollow' && entry.success && !entry.dryRun && (
                <button
                  type="button"
                  class="iu-btn iu-btn-sm iu-btn-ghost"
                  onClick={() => onFollowBackSingle(entry.targetUser)}
                >
                  {copy.rowActions.undoFollow}
                </button>
              )}
              <a
                href={`https://www.instagram.com/${encodeURIComponent(entry.targetUser.username)}/`}
                target="_blank"
                rel="noopener noreferrer"
                class="iu-btn iu-btn-sm iu-btn-ghost"
              >
                <ExternalIcon />
              </a>
            </div>
          </div>
        );
      })}
    </div>
  );
}
