/**
 * Insta Unfollow — Cross-Browser WebExtension API Wrapper
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Normalizes `browser.*` (Firefox / Safari / Polyfill) and `chrome.*` (Chromium)
 * without external runtime overhead.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const rawExt: any =
  typeof globalThis !== 'undefined' && 'browser' in globalThis
    ? // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (globalThis as any).browser
    : typeof chrome !== 'undefined'
      ? chrome
      : null;

export const ext = rawExt;

export async function storageGet<T>(key: string, fallback: T): Promise<T> {
  if (!ext?.storage?.local) {
    try {
      const raw = localStorage.getItem(`iu_${key}`);
      return raw ? (JSON.parse(raw) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  return new Promise<T>((resolve) => {
    try {
      const maybePromise = ext.storage.local.get(key, (result: Record<string, unknown>) => {
        if (ext.runtime?.lastError) {
          resolve(fallback);
          return;
        }
        resolve(result && key in result ? (result[key] as T) : fallback);
      });
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise
          .then((result: Record<string, unknown>) => {
            resolve(result && key in result ? (result[key] as T) : fallback);
          })
          .catch(() => resolve(fallback));
      }
    } catch {
      resolve(fallback);
    }
  });
}

export async function storageSet<T>(key: string, value: T): Promise<void> {
  if (!ext?.storage?.local) {
    try {
      localStorage.setItem(`iu_${key}`, JSON.stringify(value));
    } catch {
      // Ignore quota errors
    }
    return;
  }

  return new Promise<void>((resolve) => {
    try {
      const payload = { [key]: value };
      const maybePromise = ext.storage.local.set(payload, () => resolve());
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then(() => resolve()).catch(() => resolve());
      }
    } catch {
      resolve();
    }
  });
}

export function getAssetUrl(path: string): string {
  const clean = path.replace(/^\//, '');
  if (ext?.runtime?.getURL) {
    return ext.runtime.getURL(clean);
  }
  return `/${clean}`;
}

export async function sendRuntimeMessage<TReq = unknown, TRes = unknown>(
  message: TReq,
): Promise<TRes | null> {
  if (!ext?.runtime?.sendMessage) return null;
  return new Promise<TRes | null>((resolve) => {
    try {
      const maybePromise = ext.runtime.sendMessage(message, (response: TRes) => {
        if (ext.runtime?.lastError) {
          resolve(null);
          return;
        }
        resolve(response ?? null);
      });
      if (maybePromise && typeof maybePromise.then === 'function') {
        maybePromise.then((res: TRes) => resolve(res ?? null)).catch(() => resolve(null));
      }
    } catch {
      resolve(null);
    }
  });
}
