/**
 * Insta Unfollow — Local IndexedDB & Preferences Persistence
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * All user data stays 100% local in the browser, strictly partitioned by `accountId` (ds_user_id).
 */

import { detectBrowserLocale } from '../i18n/translations';
import { storageGet, storageSet } from './ext-api';
import type {
  AccountSnapshot,
  AuditLogEntry,
  IgUser,
  PopupStatusSummary,
  QueueConfig,
  QueueState,
  UserPreferences,
} from './types';

const DB_NAME = 'insta_unfollow_ledger_v1';
const DB_VERSION = 1;

const STORE_SNAPSHOTS = 'snapshots';
const STORE_WHITELIST = 'whitelist';
const STORE_AUDIT = 'audit_logs';
const STORE_QUEUES = 'queues';

export const DEFAULT_QUEUE_CONFIG: QueueConfig = {
  preset: 'conservative',
  minDelayMs: 8500,
  maxDelayMs: 16500,
  batchSize: 25,
  batchPauseMinMs: 180_000,
  batchPauseMaxMs: 280_000,
  dailySoftLimit: 120,
  dryRun: false,
  protectVerified: true,
  protectFavorites: true,
};

export const DEFAULT_PREFERENCES: UserPreferences = {
  locale: detectBrowserLocale(),
  theme: 'auto',
  acceptedLegalAt: null,
  completedTutorialAt: null,
  scanSpeed: 'gradual',
  queueConfig: DEFAULT_QUEUE_CONFIG,
  coffeePromptDismissedUntil: 0,
};

let dbInstancePromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
  if (dbInstancePromise) return dbInstancePromise;

  dbInstancePromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);

    req.onupgradeneeded = () => {
      const db = req.result;

      if (!db.objectStoreNames.contains(STORE_SNAPSHOTS)) {
        const snapStore = db.createObjectStore(STORE_SNAPSHOTS, { keyPath: 'id' });
        snapStore.createIndex('by_account', 'accountId', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_WHITELIST)) {
        const wlStore = db.createObjectStore(STORE_WHITELIST, { keyPath: 'compoundKey' });
        wlStore.createIndex('by_account', 'accountId', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_AUDIT)) {
        const auditStore = db.createObjectStore(STORE_AUDIT, { keyPath: 'id' });
        auditStore.createIndex('by_account', 'accountId', { unique: false });
      }

      if (!db.objectStoreNames.contains(STORE_QUEUES)) {
        db.createObjectStore(STORE_QUEUES, { keyPath: 'accountId' });
      }
    };

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Falha ao abrir banco local IndexedDB.'));
  });

  return dbInstancePromise;
}

function runTx<T>(
  storeName: string,
  mode: IDBTransactionMode,
  fn: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
  return openDb().then(
    (db) =>
      new Promise<T>((resolve, reject) => {
        const tx = db.transaction(storeName, mode);
        const store = tx.objectStore(storeName);
        const req = fn(store);
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      }),
  );
}

export async function saveSnapshot(snapshot: AccountSnapshot, maxKeep = 8): Promise<void> {
  await runTx(STORE_SNAPSHOTS, 'readwrite', (s) => s.put(snapshot));

  // Prune older snapshots per account so IndexedDB stays compact
  const all = await getSnapshotsForAccount(snapshot.accountId);
  if (all.length > maxKeep) {
    const toDelete = all.slice(maxKeep);
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_SNAPSHOTS, 'readwrite');
      const store = tx.objectStore(STORE_SNAPSHOTS);
      for (const old of toDelete) {
        store.delete(old.id);
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }
}

export async function getSnapshotsForAccount(accountId: string): Promise<AccountSnapshot[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SNAPSHOTS, 'readonly');
    const idx = tx.objectStore(STORE_SNAPSHOTS).index('by_account');
    const req = idx.getAll(IDBKeyRange.only(accountId));
    req.onsuccess = () => {
      const items = (req.result as AccountSnapshot[]) || [];
      items.sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => reject(req.error);
  });
}

interface WhitelistRecord {
  compoundKey: string;
  accountId: string;
  user: IgUser;
  addedAt: number;
}

export async function getWhitelistedUsers(accountId: string): Promise<Map<string, IgUser>> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_WHITELIST, 'readonly');
    const idx = tx.objectStore(STORE_WHITELIST).index('by_account');
    const req = idx.getAll(IDBKeyRange.only(accountId));
    req.onsuccess = () => {
      const map = new Map<string, IgUser>();
      for (const rec of (req.result as WhitelistRecord[]) || []) {
        map.set(rec.user.id, rec.user);
      }
      resolve(map);
    };
    req.onerror = () => reject(req.error);
  });
}

export async function setWhitelistedUser(
  accountId: string,
  user: IgUser,
  whitelisted: boolean,
): Promise<void> {
  const compoundKey = `${accountId}:${user.id}`;
  if (whitelisted) {
    const record: WhitelistRecord = {
      compoundKey,
      accountId,
      user,
      addedAt: Date.now(),
    };
    await runTx(STORE_WHITELIST, 'readwrite', (s) => s.put(record));
  } else {
    await runTx(STORE_WHITELIST, 'readwrite', (s) => s.delete(compoundKey));
  }
}

export async function bulkSetWhitelistedUsers(
  accountId: string,
  users: IgUser[],
  whitelisted: boolean,
): Promise<void> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_WHITELIST, 'readwrite');
    const store = tx.objectStore(STORE_WHITELIST);
    const now = Date.now();
    for (const user of users) {
      const compoundKey = `${accountId}:${user.id}`;
      if (whitelisted) {
        store.put({ compoundKey, accountId, user, addedAt: now } satisfies WhitelistRecord);
      } else {
        store.delete(compoundKey);
      }
    }
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function appendAuditLog(entry: AuditLogEntry): Promise<void> {
  await runTx(STORE_AUDIT, 'readwrite', (s) => s.put(entry));
  if (!entry.dryRun && entry.success) {
    await recordActionTimestamp(entry.accountId, entry.timestamp);
  }
}

export async function getAuditLogsForAccount(
  accountId: string,
  limit = 300,
): Promise<AuditLogEntry[]> {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_AUDIT, 'readonly');
    const idx = tx.objectStore(STORE_AUDIT).index('by_account');
    const req = idx.getAll(IDBKeyRange.only(accountId));
    req.onsuccess = () => {
      const items = (req.result as AuditLogEntry[]) || [];
      items.sort((a, b) => b.timestamp - a.timestamp);
      resolve(items.slice(0, limit));
    };
    req.onerror = () => reject(req.error);
  });
}

export async function saveQueueState(state: QueueState): Promise<void> {
  await runTx(STORE_QUEUES, 'readwrite', (s) => s.put(state));
}

export async function getQueueState(accountId: string): Promise<QueueState | null> {
  const res = await runTx<QueueState | undefined>(STORE_QUEUES, 'readonly', (s) =>
    s.get(accountId),
  );
  return res ?? null;
}

export async function clearQueueState(accountId: string): Promise<void> {
  await runTx(STORE_QUEUES, 'readwrite', (s) => s.delete(accountId));
}

// --- Cross-context Preferences & 24h Safety Budget (Extension Storage) ---

export async function getPreferences(): Promise<UserPreferences> {
  const stored = await storageGet<Partial<UserPreferences>>('preferences', {});
  return {
    ...DEFAULT_PREFERENCES,
    ...stored,
    queueConfig: {
      ...DEFAULT_QUEUE_CONFIG,
      ...(stored.queueConfig || {}),
    },
  };
}

export async function savePreferences(prefs: UserPreferences): Promise<void> {
  await storageSet('preferences', prefs);
}

async function recordActionTimestamp(accountId: string, timestamp: number): Promise<void> {
  const key = `actions24h_${accountId}`;
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const list = await storageGet<number[]>(key, []);
  const pruned = list.filter((ts) => ts >= cutoff);
  pruned.push(timestamp);
  await storageSet(key, pruned);
}

export async function getActionsCountLast24h(accountId: string): Promise<number> {
  const key = `actions24h_${accountId}`;
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  const list = await storageGet<number[]>(key, []);
  const pruned = list.filter((ts) => ts >= cutoff);
  if (pruned.length !== list.length) {
    await storageSet(key, pruned);
  }
  return pruned.length;
}

export async function saveMirrorSummary(summary: PopupStatusSummary): Promise<void> {
  await storageSet('mirror_summary', summary);
}

export async function getMirrorSummary(): Promise<PopupStatusSummary | null> {
  return storageGet<PopupStatusSummary | null>('mirror_summary', null);
}
