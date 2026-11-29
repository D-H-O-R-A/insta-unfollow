/**
 * Insta Unfollow — Background Service Worker (Scheduler & Tab Bridge)
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import { ext } from '../core/ext-api';

const ALARM_QUEUE_HEARTBEAT = 'iu_queue_heartbeat';

interface RuntimeMsg {
  type: string;
  delayMs?: number;
  command?:
    | 'OPEN_STUDIO'
    | 'PAUSE_QUEUE'
    | 'RESUME_QUEUE'
    | 'STOP_QUEUE'
    | 'GET_LIVE_STATUS'
    | 'CHECK_TAB_CONTEXT';
}

export default defineBackground(() => {
  let trackedInstagramTabId: number | null = null;
  let fastWakeTimer: ReturnType<typeof setTimeout> | null = null;

  async function findInstagramTabId(): Promise<number | null> {
    if (!ext?.tabs?.query) return trackedInstagramTabId;
    try {
      const tabs = await new Promise<Array<{ id?: number; active?: boolean }>>((resolve) => {
        const p = ext.tabs.query({ url: 'https://www.instagram.com/*' }, (res: unknown) =>
          resolve((res as Array<{ id?: number; active?: boolean }>) || []),
        );
        if (p && typeof p.then === 'function') {
          p.then((res: unknown) =>
            resolve((res as Array<{ id?: number; active?: boolean }>) || []),
          ).catch(() => resolve([]));
        }
      });

      if (!tabs.length) return null;
      const activeIg = tabs.find((t) => t.active && typeof t.id === 'number');
      return activeIg?.id ?? tabs[0].id ?? null;
    } catch {
      return trackedInstagramTabId;
    }
  }

  async function notifyInstagramTab(payload: Record<string, unknown>): Promise<unknown> {
    const tabId = trackedInstagramTabId ?? (await findInstagramTabId());
    if (tabId == null || !ext?.tabs?.sendMessage) return null;

    return new Promise((resolve) => {
      try {
        const p = ext.tabs.sendMessage(tabId, payload, (res: unknown) => {
          if (ext.runtime?.lastError) {
            resolve(null);
            return;
          }
          resolve(res ?? null);
        });
        if (p && typeof p.then === 'function') {
          p.then((res: unknown) => resolve(res ?? null)).catch(() => resolve(null));
        }
      } catch {
        resolve(null);
      }
    });
  }

  if (ext?.alarms?.onAlarm) {
    ext.alarms.onAlarm.addListener((alarm: { name?: string }) => {
      if (alarm?.name === ALARM_QUEUE_HEARTBEAT) {
        void notifyInstagramTab({ type: 'IU_BG_HEARTBEAT' });
      }
    });
  }

  if (ext?.runtime?.onMessage) {
    ext.runtime.onMessage.addListener(
      (
        msg: RuntimeMsg,
        sender: { tab?: { id?: number } },
        sendResponse: (res?: unknown) => void,
      ) => {
        if (sender?.tab?.id) {
          trackedInstagramTabId = sender.tab.id;
        }

        if (msg?.type === 'IU_SCHEDULE_WAKEUP') {
          const delayMs = Math.max(300, Number(msg.delayMs ?? 5000));
          if (fastWakeTimer) clearTimeout(fastWakeTimer);

          if (delayMs < 28_000) {
            fastWakeTimer = setTimeout(() => {
              void notifyInstagramTab({ type: 'IU_BG_HEARTBEAT' });
            }, delayMs + 80);
          }

          if (ext?.alarms?.create) {
            // Chrome alarms minimum period in packed MV3 is 0.5 min (30s); acts as safety net for long batch pauses
            ext.alarms.create(ALARM_QUEUE_HEARTBEAT, {
              when: Date.now() + Math.max(30_000, delayMs),
            });
          }
          sendResponse({ ok: true });
          return false;
        }

        if (msg?.type === 'IU_CANCEL_WAKEUP') {
          if (fastWakeTimer) {
            clearTimeout(fastWakeTimer);
            fastWakeTimer = null;
          }
          if (ext?.alarms?.clear) {
            ext.alarms.clear(ALARM_QUEUE_HEARTBEAT);
          }
          sendResponse({ ok: true });
          return false;
        }

        if (msg?.type === 'IU_POPUP_COMMAND') {
          (async () => {
            if (msg.command === 'CHECK_TAB_CONTEXT') {
              let isCurrentTabInstagram = false;
              let liveSession = null;

              if (ext?.tabs?.query) {
                const activeTabs = await new Promise<Array<{ id?: number; url?: string }>>(
                  (resolve) => {
                    const p = ext.tabs.query(
                      { active: true, currentWindow: true },
                      (res: unknown) =>
                        resolve((res as Array<{ id?: number; url?: string }>) || []),
                    );
                    if (p && typeof p.then === 'function') {
                      p.then((res: unknown) =>
                        resolve((res as Array<{ id?: number; url?: string }>) || []),
                      ).catch(() => resolve([]));
                    }
                  },
                );
                const fg = activeTabs[0];
                if (fg?.url && fg.url.startsWith('https://www.instagram.com/')) {
                  isCurrentTabInstagram = true;
                  if (typeof fg.id === 'number') {
                    trackedInstagramTabId = fg.id;
                    liveSession = await notifyInstagramTab({
                      type: 'IU_COMMAND',
                      command: 'GET_LIVE_STATUS',
                    });
                  }
                }
              }

              const anyIgTabId = await findInstagramTabId();
              sendResponse({
                ok: true,
                isCurrentTabInstagram,
                hasInstagramTab: anyIgTabId != null,
                liveSession,
              });
              return;
            }

            const tabId = await findInstagramTabId();
            if (msg.command === 'OPEN_STUDIO') {
              if (tabId != null && ext?.tabs?.update) {
                ext.tabs.update(tabId, { active: true });
                await notifyInstagramTab({ type: 'IU_COMMAND', command: 'OPEN_STUDIO' });
                sendResponse({ ok: true, openedExisting: true });
              } else if (ext?.tabs?.create) {
                ext.tabs.create({ url: 'https://www.instagram.com/?iu_studio=1' });
                sendResponse({ ok: true, createdNew: true });
              } else {
                sendResponse({ ok: false });
              }
              return;
            }

            const res = await notifyInstagramTab({
              type: 'IU_COMMAND',
              command: msg.command,
            });
            sendResponse({ ok: true, hasInstagramTab: tabId != null, data: res });
          })();
          return true;
        }

        return false;
      },
    );
  }
});
