/**
 * Insta Unfollow — Live Safe Queue Dock & Confirmation Bar
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import { useEffect, useState } from 'preact/hooks';
import type { QueueActionType, QueueConfig, QueueState, RelationshipCategory } from '../core/types';
import type { TranslationSchema } from '../i18n/translations';
import { CoffeeIcon } from './icons';

export const BUY_ME_A_COFFEE_URL = 'https://buymeacoffee.com/diegooris';

interface QueueDockProps {
  copy: TranslationSchema;
  activeTab: RelationshipCategory | 'history' | 'settings' | 'info';
  selectedCount: number;
  queueState: QueueState | null;
  queueConfig: QueueConfig;
  showCoffeeBanner: boolean;
  onDismissCoffee: () => void;
  onRequestStartQueue: (action: QueueActionType) => void;
  onPauseQueue: () => void;
  onResumeQueue: () => void;
  onStopQueue: () => void;
  onMinimize: () => void;
}

export function QueueDock(props: QueueDockProps) {
  const {
    copy,
    activeTab,
    selectedCount,
    queueState,
    queueConfig,
    showCoffeeBanner,
    onDismissCoffee,
    onRequestStartQueue,
    onPauseQueue,
    onResumeQueue,
    onStopQueue,
    onMinimize,
  } = props;

  const [confirmingAction, setConfirmingAction] = useState<QueueActionType | null>(null);
  const [nowMs, setNowMs] = useState(() => Date.now());

  const isQueueActive =
    queueState &&
    (queueState.status === 'running' ||
      queueState.status === 'paused' ||
      queueState.status === 'cooldown_batch' ||
      queueState.status === 'circuit_broken');

  useEffect(() => {
    if (!queueState?.nextRunAt || (queueState.status !== 'running' && queueState.status !== 'cooldown_batch')) {
      return;
    }
    const id = setInterval(() => setNowMs(Date.now()), 200);
    return () => clearInterval(id);
  }, [queueState?.nextRunAt, queueState?.status]);

  useEffect(() => {
    setConfirmingAction(null);
  }, [activeTab]);

  // 1. Live Active Queue View
  if (isQueueActive && queueState) {
    const total = queueState.items.length;
    const processed = queueState.succeeded + queueState.failed + queueState.skipped;
    const pct = total > 0 ? Math.min(100, Math.round((processed / total) * 100)) : 0;
    const currentItem = queueState.items[queueState.currentIndex];
    const remainingSec = queueState.nextRunAt
      ? Math.max(0, (queueState.nextRunAt - nowMs) / 1000).toFixed(1)
      : null;

    const statusLabel =
      queueState.status === 'running'
        ? copy.queue.running
        : queueState.status === 'cooldown_batch'
          ? copy.queue.cooldown
          : queueState.status === 'circuit_broken'
            ? copy.queue.circuitBroken
            : copy.queue.paused;

    const dotState =
      queueState.status === 'circuit_broken'
        ? 'danger'
        : queueState.status === 'paused' || queueState.status === 'cooldown_batch'
          ? 'warn'
          : 'ok';

    return (
      <div class="iu-dock">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, minWidth: '240px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span class="iu-status-dot" data-state={dotState} />
            <strong style={{ fontSize: '13px' }}>{statusLabel}</strong>
            {queueState.dryRun && <span class="iu-pill iu-pill-warn">{copy.queue.dryRunTag}</span>}
            {currentItem && queueState.status === 'running' && (
              <span class="iu-mono" style={{ fontSize: '12px', color: 'var(--muted)' }}>
                @{currentItem.user.username}
              </span>
            )}
            {remainingSec && (queueState.status === 'running' || queueState.status === 'cooldown_batch') && (
              <span class="iu-mono" style={{ fontSize: '12px', color: 'var(--faint)' }}>
                · {copy.queue.nextIn(remainingSec)}
              </span>
            )}
          </div>

          {queueState.stopReason ? (
            <span style={{ fontSize: '12px', color: 'var(--danger-ink)' }}>{queueState.stopReason}</span>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div
                style={{
                  width: '180px',
                  height: '5px',
                  background: 'var(--raised)',
                  borderRadius: '999px',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    width: `${pct}%`,
                    height: '100%',
                    background: 'var(--text)',
                    transition: 'width 180ms ease',
                  }}
                />
              </div>
              <span class="iu-num" style={{ fontSize: '12px', color: 'var(--muted)' }}>
                {copy.queue.progress(processed, total, queueState.succeeded, queueState.failed)}
              </span>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {(queueState.status === 'running' || queueState.status === 'cooldown_batch') && (
            <button type="button" class="iu-btn iu-btn-sm" onClick={onPauseQueue}>
              {copy.queue.pauseBtn}
            </button>
          )}
          {(queueState.status === 'paused' || queueState.status === 'circuit_broken') && (
            <button type="button" class="iu-btn iu-btn-sm iu-btn-primary" onClick={onResumeQueue}>
              {copy.queue.resumeBtn}
            </button>
          )}
          <button type="button" class="iu-btn iu-btn-sm" onClick={onMinimize}>
            {copy.queue.minimizeBtn}
          </button>
          <button type="button" class="iu-btn iu-btn-sm iu-btn-danger" onClick={onStopQueue}>
            {copy.queue.stopBtn}
          </button>
        </div>
      </div>
    );
  }

  // 2. Post-Completion Summary & Optional Ethical Buy Me a Coffee Card
  if (queueState?.status === 'completed') {
    const total = queueState.items.length;
    const processed = queueState.succeeded + queueState.failed + queueState.skipped;

    if (queueState.succeeded >= 3 && showCoffeeBanner) {
      return (
        <div class="iu-dock">
          <div class="iu-coffee-banner" style={{ width: '100%' }}>
            <div style={{ flex: 1, minWidth: '240px' }}>
              <div style={{ fontWeight: 600, fontSize: '13px', marginBottom: '2px' }}>
                {copy.coffee.bannerTitle(queueState.succeeded)}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
                {copy.coffee.bannerBody}
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <a
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                class="iu-btn-coffee"
              >
                <CoffeeIcon />
                <span>{copy.coffee.button}</span>
              </a>
              <button type="button" class="iu-btn iu-btn-ghost iu-btn-sm" onClick={onDismissCoffee}>
                {copy.coffee.dismiss}
              </button>
              <button type="button" class="iu-btn iu-btn-sm" onClick={onStopQueue}>
                {copy.queue.stopBtn}
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div class="iu-dock">
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span class="iu-status-dot" />
          <strong style={{ fontSize: '13px' }}>{copy.queue.completed}</strong>
          <span class="iu-num" style={{ fontSize: '12px', color: 'var(--muted)' }}>
            {copy.queue.progress(processed, total, queueState.succeeded, queueState.failed)}
          </span>
        </div>
        <button type="button" class="iu-btn iu-btn-sm" onClick={onStopQueue}>
          OK
        </button>
      </div>
    );
  }

  // 3. Explicit Confirmation Bar Before Launching Queue
  if (confirmingAction && selectedCount > 0) {
    const modeSummary = `${(queueConfig.minDelayMs / 1000).toFixed(1)}s–${(
      queueConfig.maxDelayMs / 1000
    ).toFixed(1)}s`;
    const title =
      confirmingAction === 'remove_follower'
        ? copy.queue.confirmRemoveFollowerTitle
        : copy.queue.confirmUnfollowTitle;

    return (
      <div class="iu-dock">
        <div style={{ flex: 1, minWidth: '240px' }}>
          <div style={{ fontWeight: 600, fontSize: '13px' }}>{title}</div>
          <div style={{ fontSize: '12px', color: 'var(--muted)' }}>
            {copy.queue.confirmBody(selectedCount, modeSummary, queueConfig.dryRun)}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <button
            type="button"
            class="iu-btn iu-btn-sm"
            onClick={() => setConfirmingAction(null)}
          >
            {copy.queue.cancel}
          </button>
          <button
            type="button"
            class="iu-btn iu-btn-sm iu-btn-danger"
            onClick={() => {
              const act = confirmingAction;
              setConfirmingAction(null);
              onRequestStartQueue(act);
            }}
          >
            {copy.queue.startConfirm}
          </button>
        </div>
      </div>
    );
  }

  // 4. Selection Action Bar (Only shown on list tabs when accounts are selected)
  if (
    selectedCount === 0 ||
    activeTab === 'history' ||
    activeTab === 'settings' ||
    activeTab === 'info'
  ) {
    return null;
  }

  return (
    <div class="iu-dock">
      <span class="iu-num" style={{ fontSize: '13px', color: 'var(--muted)' }}>
        <strong style={{ color: 'var(--text)' }}>{copy.queue.selectedCountLabel(selectedCount)}</strong>
        {queueConfig.dryRun ? ` · ${copy.queue.dryRunTag}` : ''}
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {(activeTab === 'non_followers' ||
          activeTab === 'mutuals' ||
          activeTab === 'pending_requests' ||
          activeTab === 'whitelisted') && (
          <button
            type="button"
            class="iu-btn iu-btn-primary"
            onClick={() => setConfirmingAction('unfollow')}
          >
            {copy.queue.unfollowSelected(selectedCount)}
          </button>
        )}

        {(activeTab === 'followers' || activeTab === 'fans' || activeTab === 'mutuals') && (
          <button
            type="button"
            class="iu-btn iu-btn-danger"
            onClick={() => setConfirmingAction('remove_follower')}
          >
            {copy.queue.removeFollowersSelected(selectedCount)}
          </button>
        )}

        {(activeTab === 'fans' || activeTab === 'lost_followers') && (
          <button
            type="button"
            class="iu-btn"
            onClick={() => onRequestStartQueue('follow')}
          >
            {copy.queue.followBackSelected(selectedCount)}
          </button>
        )}
      </div>
    </div>
  );
}
