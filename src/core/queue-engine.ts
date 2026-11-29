/**
 * Insta Unfollow — Humanized Anti-Block Safe Queue Engine
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import {
  followAccount,
  IgRateLimitError,
  removeFollowerAccount,
  resolveNumericUserId,
  unfollowAccount,
} from './ig-api';
import { appendAuditLog, saveQueueState } from './db';
import { sendRuntimeMessage } from './ext-api';
import type {
  IgSession,
  IgUser,
  QueueActionType,
  QueueConfig,
  QueueItem,
  QueueState,
  SafetyPreset,
} from './types';

export const SAFETY_PRESETS: Record<
  Exclude<SafetyPreset, 'custom'>,
  Omit<QueueConfig, 'preset' | 'dryRun' | 'protectVerified' | 'protectFavorites'>
> = {
  conservative: {
    minDelayMs: 8500,
    maxDelayMs: 16500,
    batchSize: 25,
    batchPauseMinMs: 180_000,
    batchPauseMaxMs: 280_000,
    dailySoftLimit: 120,
  },
  balanced: {
    minDelayMs: 5000,
    maxDelayMs: 10000,
    batchSize: 35,
    batchPauseMinMs: 120_000,
    batchPauseMaxMs: 180_000,
    dailySoftLimit: 180,
  },
};

/**
 * Generates human-like non-uniform jitter (triangular distribution centered slightly right)
 * so inter-request intervals never follow a flat robotic uniform clock.
 */
export function computeHumanJitterMs(minMs: number, maxMs: number): number {
  const safeMin = Math.max(2500, minMs);
  const safeMax = Math.max(safeMin + 500, maxMs);
  const u = (Math.random() + Math.random()) / 2;
  return Math.round(safeMin + u * (safeMax - safeMin));
}

export type QueueListener = (state: QueueState) => void;

export class SafeQueueController {
  private state: QueueState | null = null;
  private config: QueueConfig;
  private sessionProvider: () => IgSession | null;
  private whitelistProvider: () => Set<string>;
  private listeners = new Set<QueueListener>();
  private localTimer: ReturnType<typeof setTimeout> | null = null;
  private processingLock = false;

  constructor(opts: {
    config: QueueConfig;
    sessionProvider: () => IgSession | null;
    whitelistProvider: () => Set<string>;
  }) {
    this.config = opts.config;
    this.sessionProvider = opts.sessionProvider;
    this.whitelistProvider = opts.whitelistProvider;
  }

  public updateConfig(config: QueueConfig): void {
    this.config = config;
  }

  public getState(): QueueState | null {
    return this.state;
  }

  public subscribe(listener: QueueListener): () => void {
    this.listeners.add(listener);
    if (this.state) listener(this.state);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(): void {
    if (!this.state) return;
    const snapshot: QueueState = {
      ...this.state,
      items: [...this.state.items],
    };
    for (const listener of this.listeners) {
      listener(snapshot);
    }
    void saveQueueState(snapshot);
  }

  public hydrateExisting(saved: QueueState | null): void {
    if (!saved) return;
    // If browser closed mid-flight, restore in safe paused state so user explicitly resumes
    if (saved.status === 'running' || saved.status === 'cooldown_batch') {
      saved.status = 'paused';
      saved.nextRunAt = null;
    }
    this.state = saved;
    this.emit();
  }

  public startNewQueue(
    accountId: string,
    targets: IgUser[],
    actionType: QueueActionType,
    dryRun: boolean,
  ): QueueState {
    this.clearTimers();

    const items: QueueItem[] = targets.map((user) => ({
      user,
      action: actionType,
      status: 'pending',
    }));

    this.state = {
      accountId,
      status: 'running',
      actionType,
      dryRun,
      items,
      currentIndex: 0,
      succeeded: 0,
      failed: 0,
      skipped: 0,
      nextRunAt: Date.now() + 350,
      startedAt: Date.now(),
      finishedAt: null,
    };

    this.emit();
    this.scheduleWakeup(350);
    return this.state;
  }

  public pause(): void {
    if (!this.state) return;
    if (this.state.status !== 'running' && this.state.status !== 'cooldown_batch') return;
    this.clearTimers();
    this.state.status = 'paused';
    this.state.nextRunAt = null;
    this.emit();
  }

  public resume(): void {
    if (!this.state) return;
    if (this.state.status !== 'paused' && this.state.status !== 'circuit_broken') return;
    if (this.state.currentIndex >= this.state.items.length) return;

    this.state.status = 'running';
    this.state.stopReason = undefined;
    this.state.nextRunAt = Date.now() + 600;
    this.emit();
    this.scheduleWakeup(600);
  }

  public stopAndClear(): void {
    this.clearTimers();
    if (this.state) {
      this.state.status = 'idle';
      this.state.nextRunAt = null;
      this.state.finishedAt = Date.now();
      this.emit();
    }
    this.state = null;
  }

  /**
   * Invoked either by local timer OR by Background Service Worker anti-throttling tick.
   */
  public async onHeartbeatTick(): Promise<void> {
    if (!this.state) return;
    if (this.state.status !== 'running' && this.state.status !== 'cooldown_batch') return;
    if (this.processingLock) return;

    if (this.state.nextRunAt && Date.now() < this.state.nextRunAt - 150) {
      return;
    }

    await this.processNext();
  }

  private clearTimers(): void {
    if (this.localTimer) {
      clearTimeout(this.localTimer);
      this.localTimer = null;
    }
    void sendRuntimeMessage({ type: 'IU_CANCEL_WAKEUP' });
  }

  private scheduleWakeup(delayMs: number): void {
    if (this.localTimer) clearTimeout(this.localTimer);
    this.localTimer = setTimeout(() => {
      void this.onHeartbeatTick();
    }, delayMs);

    // Also register wakeup in Background Service Worker so backgrounded tabs don't stall
    void sendRuntimeMessage({
      type: 'IU_SCHEDULE_WAKEUP',
      delayMs,
    });
  }

  private async processNext(): Promise<void> {
    if (!this.state || this.processingLock) return;
    this.processingLock = true;

    try {
      // Advance past any non-pending items
      while (
        this.state.currentIndex < this.state.items.length &&
        this.state.items[this.state.currentIndex].status !== 'pending'
      ) {
        this.state.currentIndex += 1;
      }

      if (this.state.currentIndex >= this.state.items.length) {
        this.state.status = 'completed';
        this.state.nextRunAt = null;
        this.state.finishedAt = Date.now();
        this.clearTimers();
        this.emit();
        return;
      }

      // Restore status to running if coming out of a batch coffee-break
      this.state.status = 'running';

      const idx = this.state.currentIndex;
      const item = this.state.items[idx];
      const whitelist = this.whitelistProvider();

      // Safety shield check right before execution
      const isProtected =
        whitelist.has(item.user.id) ||
        whitelist.has(item.user.username.toLowerCase()) ||
        (this.config.protectVerified && item.user.isVerified && item.action === 'unfollow') ||
        (this.config.protectFavorites && item.user.isFavorite && item.action === 'unfollow');

      if (isProtected) {
        item.status = 'skipped';
        item.processedAt = Date.now();
        this.state.skipped += 1;
        this.state.currentIndex += 1;
        this.state.nextRunAt = Date.now() + 120;
        this.emit();
        this.scheduleWakeup(120);
        return;
      }

      const session = this.sessionProvider();
      if (!session) {
        this.state.status = 'circuit_broken';
        this.state.nextRunAt = null;
        this.state.stopReason = 'Sessão do Instagram expirada ou desconectada.';
        this.clearTimers();
        this.emit();
        return;
      }

      item.status = 'processing';
      this.emit();

      try {
        if (!this.state.dryRun) {
          const numericId = await resolveNumericUserId(session, item.user);
          item.user.id = numericId;

          if (item.action === 'unfollow') {
            await unfollowAccount(session, numericId);
          } else if (item.action === 'remove_follower') {
            await removeFollowerAccount(session, numericId);
          } else {
            await followAccount(session, numericId);
          }
        }

        item.status = 'done';
        item.processedAt = Date.now();
        this.state.succeeded += 1;

        await appendAuditLog({
          id: `${Date.now()}_${item.user.id}_${Math.random().toString(36).slice(2, 7)}`,
          accountId: this.state.accountId,
          targetUser: item.user,
          action: item.action,
          dryRun: this.state.dryRun,
          success: true,
          timestamp: Date.now(),
        });
      } catch (err) {
        if (err instanceof IgRateLimitError) {
          item.status = 'pending';
          this.state.status = 'circuit_broken';
          this.state.nextRunAt = null;
          this.state.stopReason = err.isCheckpoint
            ? 'O Instagram solicitou verificação de segurança (Checkpoint). Pause o uso por hoje.'
            : `Limite temporário detectado pelo Instagram (${err.message}). Fila pausada automaticamente para proteger sua conta.`;
          this.clearTimers();
          this.emit();
          return;
        }

        const msg = err instanceof Error ? err.message : String(err);
        item.status = 'failed';
        item.error = msg;
        item.processedAt = Date.now();
        this.state.failed += 1;

        await appendAuditLog({
          id: `${Date.now()}_${item.user.id}_${Math.random().toString(36).slice(2, 7)}`,
          accountId: this.state.accountId,
          targetUser: item.user,
          action: item.action,
          dryRun: this.state.dryRun,
          success: false,
          errorMessage: msg,
          timestamp: Date.now(),
        });
      }

      this.state.currentIndex += 1;

      if (this.state.currentIndex >= this.state.items.length) {
        this.state.status = 'completed';
        this.state.nextRunAt = null;
        this.state.finishedAt = Date.now();
        this.clearTimers();
        this.emit();
        return;
      }

      // If user paused while the in-flight request was completing, respect pause
      if ((this.state.status as string) === 'paused') {
        this.state.nextRunAt = null;
        this.clearTimers();
        this.emit();
        return;
      }

      // Determine next interval: fast in Dry Run, humanized jitter + batch coffee-breaks in Live mode
      let waitMs: number;
      if (this.state.dryRun) {
        waitMs = 280;
      } else {
        const executedCount = this.state.succeeded + this.state.failed;
        const shouldBatchPause =
          this.config.batchSize > 0 &&
          executedCount > 0 &&
          executedCount % this.config.batchSize === 0;

        if (shouldBatchPause) {
          this.state.status = 'cooldown_batch';
          waitMs = computeHumanJitterMs(
            this.config.batchPauseMinMs,
            this.config.batchPauseMaxMs,
          );
        } else {
          waitMs = computeHumanJitterMs(this.config.minDelayMs, this.config.maxDelayMs);
        }
      }

      this.state.nextRunAt = Date.now() + waitMs;
      this.emit();
      this.scheduleWakeup(waitMs);
    } finally {
      this.processingLock = false;
    }
  }
}
