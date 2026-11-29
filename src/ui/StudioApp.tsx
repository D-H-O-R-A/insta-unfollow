/**
 * Insta Unfollow — Main Studio Workspace (Shadow DOM Application)
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { parseInstagramExportFiles } from '../core/data-import';
import {
  bulkSetWhitelistedUsers,
  clearQueueState,
  DEFAULT_PREFERENCES,
  getActionsCountLast24h,
  getAuditLogsForAccount,
  getPreferences,
  getQueueState,
  getSnapshotsForAccount,
  getWhitelistedUsers,
  saveMirrorSummary,
  savePreferences,
  saveSnapshot,
  setWhitelistedUser,
} from '../core/db';
import { ext } from '../core/ext-api';
import {
  detectInstagramSession,
  fetchAllConnections,
  followAccount,
  hydrateSessionProfile,
  resolveNumericUserId,
} from '../core/ig-api';
import { SafeQueueController } from '../core/queue-engine';
import {
  buildRelationshipMatrix,
  computeSnapshotDiff,
  exportUsersAsCsv,
  exportUsersAsJson,
  exportUsersAsTxt,
} from '../core/snapshot-diff';
import type {
  AccountSnapshot,
  AuditLogEntry,
  IgSession,
  IgUser,
  QueueActionType,
  QueueConfig,
  QueueState,
  RelationshipCategory,
  ScanProgress,
  ThemeMode,
  UserPreferences,
} from '../core/types';
import { COPY } from '../i18n/translations';
import {
  BrandMarkIcon,
  CloseIcon,
  CoffeeIcon,
  MinimizeIcon,
  SearchIcon,
  ShieldIcon,
} from './icons';
import { ProportionBar } from './ProportionBar';
import { BUY_ME_A_COFFEE_URL, QueueDock } from './QueueDock';
import { HistoryView, SettingsView } from './SettingsAndHistory';
import { VirtualUserList } from './VirtualUserList';

export const GITHUB_REPO_URL = 'https://github.com/D-H-O-R-A/insta-unfollow';
export const AUTHOR_WEBSITE_URL = 'https://diegooris.ch';

type ActiveView = RelationshipCategory | 'history' | 'settings';

function detectHostTheme(): 'dark' | 'light' {
  try {
    const html = document.documentElement;
    if (html.classList.contains('_aa4d') || html.style.colorScheme === 'dark') {
      return 'dark';
    }
    const bg = window.getComputedStyle(document.body).backgroundColor;
    const match = bg.match(/\d+/g);
    if (match && match.length >= 3) {
      const lum = (Number(match[0]) * 299 + Number(match[1]) * 587 + Number(match[2]) * 114) / 1000;
      return lum < 128 ? 'dark' : 'light';
    }
  } catch {
    // Default dark
  }
  return 'dark';
}

function triggerFileDownload(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

interface StudioAppProps {
  initialOpen?: boolean;
  registerExternalToggle?: (fn: (forceOpen?: boolean) => void) => void;
}

export function StudioApp({ initialOpen = false, registerExternalToggle }: StudioAppProps) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [isMinimized, setIsMinimized] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [hostTheme, setHostTheme] = useState<'dark' | 'light'>(() => detectHostTheme());

  const [session, setSession] = useState<IgSession | null>(() => detectInstagramSession());
  const [snapshots, setSnapshots] = useState<AccountSnapshot[]>([]);
  const [whitelistMap, setWhitelistMap] = useState<Map<string, IgUser>>(() => new Map());
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [actions24h, setActions24h] = useState(0);

  const [activeTab, setActiveTab] = useState<ActiveView>('non_followers');
  const [searchQuery, setSearchQuery] = useState('');
  const [hideVerified, setHideVerified] = useState(true);
  const [hidePrivate, setHidePrivate] = useState(false);
  const [onlyNoAvatar, setOnlyNoAvatar] = useState(false);
  const [hideFavorites, setHideFavorites] = useState(false);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const lastClickedIndexRef = useRef<number | null>(null);

  const [scanState, setScanState] = useState<ScanProgress>({
    phase: 'idle',
    followersLoaded: 0,
    followingLoaded: 0,
    currentPage: 0,
  });
  const scanAbortRef = useRef<AbortController | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [queueState, setQueueState] = useState<QueueState | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const sessionRef = useRef<IgSession | null>(session);
  sessionRef.current = session;

  const whitelistSet = useMemo(() => {
    const s = new Set<string>();
    for (const [id, u] of whitelistMap) {
      s.add(id);
      if (u.username) s.add(u.username.toLowerCase());
    }
    return s;
  }, [whitelistMap]);

  const whitelistSetRef = useRef<Set<string>>(whitelistSet);
  whitelistSetRef.current = whitelistSet;

  const controllerRef = useRef<SafeQueueController | null>(null);
  if (!controllerRef.current) {
    controllerRef.current = new SafeQueueController({
      config: prefs.queueConfig,
      sessionProvider: () => detectInstagramSession() || sessionRef.current,
      whitelistProvider: () => whitelistSetRef.current,
    });
  }

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 2800);
  }, []);

  // Register external toggle for Instagram Sidebar Button & URL param
  useEffect(() => {
    registerExternalToggle?.((forceOpen?: boolean) => {
      setIsMinimized(false);
      setIsOpen((prev) => (typeof forceOpen === 'boolean' ? forceOpen : !prev));
    });
  }, [registerExternalToggle]);

  // Observe Instagram's dark/light mode dynamically
  useEffect(() => {
    const obs = new MutationObserver(() => setHostTheme(detectHostTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => obs.disconnect();
  }, []);

  // Keyboard Escape to close (when not running confirmation)
  useEffect(() => {
    if (!isOpen || isMinimized) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (queueState?.status === 'running' || queueState?.status === 'cooldown_batch') {
          setIsMinimized(true);
        } else {
          setIsOpen(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, isMinimized, queueState?.status]);

  // Load user preferences & subscribe to queue updates
  useEffect(() => {
    let mounted = true;
    getPreferences().then((loaded) => {
      if (!mounted) return;
      setPrefs(loaded);
      controllerRef.current?.updateConfig(loaded.queueConfig);
    });

    const unsub = controllerRef.current?.subscribe((nextQueue) => {
      if (!mounted) return;
      setQueueState(nextQueue);

      // Refresh audit logs, 24h counter, and prune removed accounts from active snapshot view
      if (nextQueue.accountId) {
        void getAuditLogsForAccount(nextQueue.accountId).then((logs) => {
          if (mounted) setAuditLogs(logs);
        });
        void getActionsCountLast24h(nextQueue.accountId).then((cnt) => {
          if (mounted) setActions24h(cnt);
        });

        if (!nextQueue.dryRun) {
          const doneIds = new Set(
            nextQueue.items
              .filter((it) => it.status === 'done')
              .map((it) => it.user.id),
          );
          if (doneIds.size > 0) {
            setSnapshots((prev) => {
              if (!prev.length) return prev;
              const latest = prev[0];
              const updatedLatest: AccountSnapshot = {
                ...latest,
                following:
                  nextQueue.actionType === 'unfollow'
                    ? latest.following.filter((u) => !doneIds.has(u.id))
                    : latest.following,
                followers:
                  nextQueue.actionType === 'remove_follower'
                    ? latest.followers.filter((u) => !doneIds.has(u.id))
                    : latest.followers,
              };
              return [updatedLatest, ...prev.slice(1)];
            });
          }
        }
      }
    });

    return () => {
      mounted = false;
      unsub?.();
    };
  }, []);

  // Hydrate active Instagram session & account-partitioned IndexedDB state
  const refreshAccountContext = useCallback(async () => {
    const detected = detectInstagramSession();
    if (!detected) {
      setSession(null);
      return;
    }

    setSession(detected);
    const [snaps, wl, logs, count24h, savedQueue, hydratedSession] = await Promise.all([
      getSnapshotsForAccount(detected.userId),
      getWhitelistedUsers(detected.userId),
      getAuditLogsForAccount(detected.userId),
      getActionsCountLast24h(detected.userId),
      getQueueState(detected.userId),
      hydrateSessionProfile(detected),
    ]);

    setSession(hydratedSession);
    setSnapshots(snaps);
    setWhitelistMap(wl);
    setAuditLogs(logs);
    setActions24h(count24h);

    if (savedQueue && !controllerRef.current?.getState()) {
      controllerRef.current?.hydrateExisting(savedQueue);
    }
  }, []);

  useEffect(() => {
    void refreshAccountContext();
  }, [refreshAccountContext, isOpen]);

  // Listen for Background Service Worker heartbeats & Toolbar Popup commands
  useEffect(() => {
    if (!ext?.runtime?.onMessage) return;
    const listener = (
      msg: { type?: string; command?: string },
      _sender: unknown,
      sendResponse: (res?: unknown) => void,
    ) => {
      if (msg?.type === 'IU_BG_HEARTBEAT') {
        void controllerRef.current?.onHeartbeatTick();
        sendResponse({ ok: true });
        return false;
      }

      if (msg?.type === 'IU_COMMAND') {
        if (msg.command === 'OPEN_STUDIO') {
          setIsMinimized(false);
          setIsOpen(true);
        } else if (msg.command === 'PAUSE_QUEUE') {
          controllerRef.current?.pause();
        } else if (msg.command === 'RESUME_QUEUE') {
          controllerRef.current?.resume();
        } else if (msg.command === 'STOP_QUEUE') {
          controllerRef.current?.stopAndClear();
          if (sessionRef.current) void clearQueueState(sessionRef.current.userId);
        }
        sendResponse({ ok: true });
        return false;
      }
      return false;
    };

    ext.runtime.onMessage.addListener(listener);
    return () => {
      try {
        ext.runtime.onMessage.removeListener(listener);
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const currentSnapshot = snapshots[0] ?? null;
  const previousSnapshot = snapshots[1] ?? null;

  const matrix = useMemo(
    () => (currentSnapshot ? buildRelationshipMatrix(currentSnapshot) : null),
    [currentSnapshot],
  );

  const temporalDiff = useMemo(
    () =>
      currentSnapshot && previousSnapshot
        ? computeSnapshotDiff(previousSnapshot, currentSnapshot)
        : null,
    [currentSnapshot, previousSnapshot],
  );

  // Sync lightweight status summary to extension storage for the Toolbar Popup
  useEffect(() => {
    const q = queueState;
    const currentItem = q ? q.items[q.currentIndex] : undefined;
    void saveMirrorSummary({
      hasInstagramTab: true,
      session: session
        ? {
            userId: session.userId,
            username: session.username,
            fullName: session.fullName,
            profilePicUrl: session.profilePicUrl,
          }
        : null,
      lastSnapshotSummary:
        currentSnapshot && matrix
          ? {
              createdAt: currentSnapshot.createdAt,
              followersCount: matrix.followers.length,
              followingCount: matrix.following.length,
              nonFollowersCount: matrix.nonFollowers.length,
              whitelistedCount: whitelistMap.size,
            }
          : null,
      queue:
        q && q.status !== 'idle'
          ? {
              status: q.status,
              actionType: q.actionType,
              total: q.items.length,
              processed: q.succeeded + q.failed + q.skipped,
              succeeded: q.succeeded,
              failed: q.failed,
              nextRunAt: q.nextRunAt,
              currentUsername: currentItem?.user.username,
              stopReason: q.stopReason,
            }
          : null,
      actionsLast24h: actions24h,
    });
  }, [session, currentSnapshot, matrix, whitelistMap.size, queueState, actions24h]);

  // Clear selection when switching tabs
  useEffect(() => {
    setSelectedIds(new Set());
    lastClickedIndexRef.current = null;
  }, [activeTab]);

  // Compute active list + filters
  const filteredUsers = useMemo<IgUser[]>(() => {
    if (!matrix && activeTab !== 'whitelisted') return [];

    let base: IgUser[] = [];
    if (activeTab === 'non_followers') base = matrix?.nonFollowers ?? [];
    else if (activeTab === 'followers') base = matrix?.followers ?? [];
    else if (activeTab === 'fans') base = matrix?.fans ?? [];
    else if (activeTab === 'mutuals') base = matrix?.mutuals ?? [];
    else if (activeTab === 'pending_requests') base = matrix?.pendingRequests ?? [];
    else if (activeTab === 'lost_followers') base = temporalDiff?.lostFollowers ?? [];
    else if (activeTab === 'whitelisted') base = Array.from(whitelistMap.values());

    const q = searchQuery.trim().toLowerCase();

    return base.filter((u) => {
      if (activeTab === 'non_followers' && (whitelistSet.has(u.id) || whitelistSet.has(u.username.toLowerCase()))) {
        // Keep protected accounts visible if user searches, otherwise exclude from non_followers cleanup view?
        // Better: show them only if not protected OR keep them clearly marked; hiding protected in non_followers prevents mistakes!
        return false;
      }
      if (hideVerified && u.isVerified && activeTab !== 'whitelisted') return false;
      if (hidePrivate && u.isPrivate) return false;
      if (onlyNoAvatar && !u.hasAnonymousProfilePicture) return false;
      if (hideFavorites && u.isFavorite) return false;

      if (q) {
        return (
          u.username.toLowerCase().includes(q) ||
          u.fullName.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [
    matrix,
    temporalDiff,
    whitelistMap,
    whitelistSet,
    activeTab,
    searchQuery,
    hideVerified,
    hidePrivate,
    onlyNoAvatar,
    hideFavorites,
  ]);

  const handleStartApiScan = async () => {
    const liveSession = detectInstagramSession();
    if (!liveSession) {
      setSession(null);
      return;
    }

    scanAbortRef.current?.abort();
    const ac = new AbortController();
    scanAbortRef.current = ac;

    setScanState({
      phase: 'followers',
      followersLoaded: 0,
      followingLoaded: 0,
      currentPage: 1,
    });

    try {
      const followers = await fetchAllConnections(liveSession, 'followers', {
        signal: ac.signal,
        onProgress: (loaded, page) => {
          setScanState((prev) => ({
            ...prev,
            phase: 'followers',
            followersLoaded: loaded,
            currentPage: page,
          }));
        },
      });

      const following = await fetchAllConnections(liveSession, 'following', {
        signal: ac.signal,
        onProgress: (loaded, page) => {
          setScanState((prev) => ({
            ...prev,
            phase: 'following',
            followingLoaded: loaded,
            currentPage: page,
          }));
        },
      });

      const snap: AccountSnapshot = {
        id: `snap_${liveSession.userId}_${Date.now()}`,
        accountId: liveSession.userId,
        accountUsername: session?.username || liveSession.username,
        createdAt: Date.now(),
        source: 'api',
        followers,
        following,
      };

      await saveSnapshot(snap);
      const updatedSnaps = await getSnapshotsForAccount(liveSession.userId);
      setSnapshots(updatedSnaps);
      setScanState({
        phase: 'done',
        followersLoaded: followers.length,
        followingLoaded: following.length,
        currentPage: 0,
      });
      setActiveTab('non_followers');
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') {
        setScanState((prev) => ({ ...prev, phase: 'idle' }));
        return;
      }
      setScanState((prev) => ({
        ...prev,
        phase: 'error',
        errorMessage: err instanceof Error ? err.message : String(err),
      }));
    }
  };

  const handleImportJsonFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const liveSession = detectInstagramSession() || session;
    const accountId = liveSession?.userId || 'local_imported';

    const rawFiles: Array<{ name: string; content: string }> = [];
    for (let i = 0; i < fileList.length; i++) {
      const f = fileList[i];
      const text = await f.text();
      rawFiles.push({ name: f.name, content: text });
    }

    const parsed = parseInstagramExportFiles(rawFiles);
    if (
      parsed.followers.length === 0 &&
      parsed.following.length === 0 &&
      parsed.pendingRequests.length === 0
    ) {
      showToast('Nenhum arquivo JSON válido do Instagram foi reconhecido.');
      return;
    }

    const snap: AccountSnapshot = {
      id: `snap_${accountId}_${Date.now()}`,
      accountId,
      accountUsername: liveSession?.username,
      createdAt: Date.now(),
      source: 'json_import',
      followers: parsed.followers,
      following: parsed.following,
      pendingRequests: parsed.pendingRequests,
    };

    await saveSnapshot(snap);
    const updatedSnaps = await getSnapshotsForAccount(accountId);
    setSnapshots(updatedSnaps);
    setActiveTab(
      parsed.following.length === 0 && parsed.pendingRequests.length > 0
        ? 'pending_requests'
        : 'non_followers',
    );
    showToast(
      `Importado: ${parsed.followers.length} seguidores · ${parsed.following.length} seguindo.`,
    );
  };

  const handleToggleSelect = (userId: string, index: number, shiftKey: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      const shouldSelect = !next.has(userId);

      if (shiftKey && lastClickedIndexRef.current !== null) {
        const start = Math.min(lastClickedIndexRef.current, index);
        const end = Math.max(lastClickedIndexRef.current, index);
        for (let i = start; i <= end; i++) {
          const item = filteredUsers[i];
          if (!item) continue;
          if (shouldSelect) next.add(item.id);
          else next.delete(item.id);
        }
      } else {
        if (shouldSelect) next.add(userId);
        else next.delete(userId);
      }

      lastClickedIndexRef.current = index;
      return next;
    });
  };

  const handleToggleProtectSingle = async (user: IgUser) => {
    if (!session) return;
    const currentlyProtected =
      whitelistMap.has(user.id) || whitelistSet.has(user.username.toLowerCase());
    await setWhitelistedUser(session.userId, user, !currentlyProtected);
    const updated = await getWhitelistedUsers(session.userId);
    setWhitelistMap(updated);
  };

  const handleBulkProtect = async (protect: boolean) => {
    if (!session || selectedIds.size === 0) return;
    const targets = filteredUsers.filter((u) => selectedIds.has(u.id));
    await bulkSetWhitelistedUsers(session.userId, targets, protect);
    const updated = await getWhitelistedUsers(session.userId);
    setWhitelistMap(updated);
    setSelectedIds(new Set());
  };

  const handleStartQueue = (action: QueueActionType) => {
    if (!session) return;
    const targets = filteredUsers.filter((u) => selectedIds.has(u.id));
    if (!targets.length) return;
    controllerRef.current?.updateConfig(prefs.queueConfig);
    controllerRef.current?.startNewQueue(
      session.userId,
      targets,
      action,
      prefs.queueConfig.dryRun,
    );
    setSelectedIds(new Set());
  };

  const handleFollowBackSingle = async (user: IgUser) => {
    const live = detectInstagramSession();
    if (!live) return;
    try {
      const numId = await resolveNumericUserId(live, user);
      await followAccount(live, numId);
      showToast(`Você voltou a seguir @${user.username}.`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Falha ao seguir conta.');
    }
  };

  const updatePrefs = async (patch: Partial<UserPreferences>) => {
    const next: UserPreferences = {
      ...prefs,
      ...patch,
      queueConfig: patch.queueConfig ?? prefs.queueConfig,
    };
    setPrefs(next);
    controllerRef.current?.updateConfig(next.queueConfig);
    await savePreferences(next);
  };

  const resolvedTheme: 'dark' | 'light' =
    prefs.theme === 'auto' ? hostTheme : prefs.theme;
  const copy = COPY[prefs.locale];

  const isScanning = scanState.phase === 'followers' || scanState.phase === 'following';
  const showCoffeeBanner = Date.now() > prefs.coffeePromptDismissedUntil;

  // Minimized Floating Pill Mode
  if (isOpen && isMinimized) {
    const q = queueState;
    const total = q?.items.length ?? 0;
    const done = q ? q.succeeded + q.failed + q.skipped : 0;

    return (
      <div class="iu-theme-root" data-theme={resolvedTheme}>
        <div class="iu-mini-pill">
          <BrandMarkIcon size={20} />
          <strong style={{ fontSize: '13px' }}>Insta Unfollow</strong>
          {q && (q.status === 'running' || q.status === 'cooldown_batch' || q.status === 'paused') && (
            <span class="iu-mono" style={{ fontSize: '12px', color: 'var(--muted)' }}>
              {done}/{total}
            </span>
          )}
          <button
            type="button"
            class="iu-btn iu-btn-sm iu-btn-primary"
            onClick={() => setIsMinimized(false)}
          >
            {copy.queue.expandBtn}
          </button>
        </div>
      </div>
    );
  }

  if (!isOpen) {
    return null;
  }

  const cycleTheme = () => {
    const order: ThemeMode[] = ['auto', 'dark', 'light'];
    const next = order[(order.indexOf(prefs.theme) + 1) % order.length];
    void updatePrefs({ theme: next });
  };

  return (
    <div class="iu-theme-root" data-theme={resolvedTheme}>
      <div
        class="iu-backdrop"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            if (queueState?.status === 'running' || queueState?.status === 'cooldown_batch') {
              setIsMinimized(true);
            } else {
              setIsOpen(false);
            }
          }
        }}
      >
        <div class="iu-shell" role="dialog" aria-modal="true" aria-label="Insta Unfollow">
          {/* Top Bar */}
          <header class="iu-topbar">
            <div class="iu-brand">
              <BrandMarkIcon size={24} />
              <span class="iu-brand-title">{copy.brand}</span>
              {session && (
                <span class="iu-session-badge">
                  {session.profilePicUrl && (
                    <img
                      src={session.profilePicUrl}
                      alt=""
                      class="iu-session-avatar"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <span>{session.username ? `@${session.username}` : `ID ${session.userId}`}</span>
                </span>
              )}
            </div>

            <div class="iu-topbar-actions">
              <a
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                class="iu-btn iu-btn-ghost iu-btn-sm"
              >
                <CoffeeIcon />
                <span>{copy.coffee.button}</span>
              </a>

              <button
                type="button"
                class="iu-btn iu-btn-ghost iu-btn-sm"
                onClick={() =>
                  void updatePrefs({ locale: prefs.locale === 'pt_BR' ? 'en' : 'pt_BR' })
                }
                title="Idioma / Language"
              >
                {prefs.locale === 'pt_BR' ? 'PT' : 'EN'}
              </button>

              <button
                type="button"
                class="iu-btn iu-btn-ghost iu-btn-sm"
                onClick={cycleTheme}
                title="Tema: Auto / Dark / Light"
              >
                {prefs.theme === 'auto' ? 'Auto' : prefs.theme === 'dark' ? 'Dark' : 'Light'}
              </button>

              <button
                type="button"
                class="iu-btn iu-btn-ghost iu-btn-sm"
                onClick={() => setIsMinimized(true)}
                title={copy.queue.minimizeBtn}
                aria-label={copy.queue.minimizeBtn}
              >
                <MinimizeIcon />
              </button>

              <button
                type="button"
                class="iu-btn iu-btn-ghost iu-btn-sm"
                onClick={() => setIsOpen(false)}
                aria-label="Fechar"
              >
                <CloseIcon />
              </button>
            </div>
          </header>

          {/* Main Workspace */}
          {!session ? (
            <div class="iu-empty">
              <h2>{copy.noSessionTitle}</h2>
              <p>{copy.noSessionBody}</p>
            </div>
          ) : (
            <main class="iu-body">
              {/* Hero Scope & Primary Scan Controls */}
              <div class="iu-hero-row">
                <div class="iu-hero-meta">
                  <h1>
                    {session.username ? `@${session.username}` : copy.subtitle}
                  </h1>
                  <div class="iu-hero-sub">
                    {isScanning ? (
                      <span class="iu-mono">
                        {scanState.phase === 'followers'
                          ? copy.scanningFollowers(scanState.followersLoaded, scanState.currentPage)
                          : copy.scanningFollowing(scanState.followingLoaded, scanState.currentPage)}
                      </span>
                    ) : scanState.phase === 'error' ? (
                      <span style={{ color: 'var(--danger-ink)' }}>{scanState.errorMessage}</span>
                    ) : currentSnapshot ? (
                      <>
                        <span>
                          Snapshot: {new Date(currentSnapshot.createdAt).toLocaleString()} (
                          {currentSnapshot.source === 'json_import' ? 'JSON' : 'API v1'})
                        </span>
                        {temporalDiff && temporalDiff.lostFollowers.length > 0 && (
                          <button
                            type="button"
                            class="iu-diff-pill"
                            onClick={() => setActiveTab('lost_followers')}
                          >
                            −{temporalDiff.lostFollowers.length} deixaram de seguir desde a análise anterior
                          </button>
                        )}
                      </>
                    ) : (
                      <span>{copy.subtitle}</span>
                    )}

                    {toastMessage && (
                      <span style={{ color: 'var(--safe-ink)', fontWeight: 500 }}>
                        · {toastMessage}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    multiple
                    style={{ display: 'none' }}
                    onChange={(e) => {
                      void handleImportJsonFiles((e.currentTarget as HTMLInputElement).files);
                      (e.currentTarget as HTMLInputElement).value = '';
                    }}
                  />

                  <button
                    type="button"
                    class="iu-btn"
                    disabled={isScanning}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    {copy.importJsonButton}
                  </button>

                  {isScanning ? (
                    <button
                      type="button"
                      class="iu-btn iu-btn-danger"
                      onClick={() => scanAbortRef.current?.abort()}
                    >
                      {copy.cancelScan}
                    </button>
                  ) : (
                    <button
                      type="button"
                      class="iu-btn iu-btn-primary"
                      onClick={() => void handleStartApiScan()}
                    >
                      {currentSnapshot ? copy.rescanButton : copy.scanButton}
                    </button>
                  )}
                </div>
              </div>

              {/* Unified KPI & Proportion Ledger */}
              {matrix && (
                <ProportionBar
                  copy={copy}
                  followingCount={matrix.following.length}
                  followersCount={matrix.followers.length}
                  mutualsCount={matrix.mutuals.length}
                  nonFollowersCount={matrix.nonFollowers.length}
                  whitelistedCount={whitelistMap.size}
                  actions24h={actions24h}
                  dailySoftLimit={prefs.queueConfig.dailySoftLimit}
                  onSelectCategory={(cat) => setActiveTab(cat)}
                />
              )}

              {/* Navigation Tabs */}
              <div class="iu-tabs-row">
                <nav class="iu-tabs" aria-label="Categorias">
                  {(
                    [
                      ['non_followers', matrix?.nonFollowers.length ?? 0],
                      ['followers', matrix?.followers.length ?? 0],
                      ['fans', matrix?.fans.length ?? 0],
                      ['mutuals', matrix?.mutuals.length ?? 0],
                      ['whitelisted', whitelistMap.size],
                      ...(temporalDiff && temporalDiff.lostFollowers.length > 0
                        ? ([['lost_followers', temporalDiff.lostFollowers.length]] as const)
                        : []),
                      ...(matrix && matrix.pendingRequests.length > 0
                        ? ([['pending_requests', matrix.pendingRequests.length]] as const)
                        : []),
                      ['history', auditLogs.length],
                      ['settings', null],
                    ] as Array<[ActiveView, number | null]>
                  ).map(([tabKey, count]) => (
                    <button
                      key={tabKey}
                      type="button"
                      class="iu-tab"
                      data-active={activeTab === tabKey ? 'true' : 'false'}
                      onClick={() => setActiveTab(tabKey)}
                    >
                      <span>{copy.tabs[tabKey]}</span>
                      {count !== null && <span class="iu-tab-count">{count}</span>}
                    </button>
                  ))}
                </nav>
              </div>

              {/* Tab Content */}
              {activeTab === 'settings' ? (
                <SettingsView
                  copy={copy}
                  config={prefs.queueConfig}
                  onChange={(nextCfg: QueueConfig) => void updatePrefs({ queueConfig: nextCfg })}
                />
              ) : activeTab === 'history' ? (
                <HistoryView
                  copy={copy}
                  logs={auditLogs}
                  onFollowBackSingle={(u) => void handleFollowBackSingle(u)}
                />
              ) : !currentSnapshot && activeTab !== 'whitelisted' ? (
                <div class="iu-empty">
                  <h2>{copy.emptyScanTitle}</h2>
                  <p>{copy.emptyScanBody}</p>
                </div>
              ) : (
                <>
                  {/* Search, Smart Filters & Export Toolbar */}
                  <div class="iu-toolbar">
                    <div class="iu-search-box">
                      <span class="iu-search-icon">
                        <SearchIcon />
                      </span>
                      <input
                        type="search"
                        class="iu-input"
                        placeholder={copy.filters.searchPlaceholder}
                        value={searchQuery}
                        onInput={(e) => setSearchQuery((e.currentTarget as HTMLInputElement).value)}
                      />
                    </div>

                    <div class="iu-chip-group">
                      <button
                        type="button"
                        class="iu-chip"
                        data-on={hideVerified ? 'true' : 'false'}
                        onClick={() => setHideVerified((v) => !v)}
                      >
                        {copy.filters.hideVerified}
                      </button>

                      <button
                        type="button"
                        class="iu-chip"
                        data-on={hideFavorites ? 'true' : 'false'}
                        onClick={() => setHideFavorites((v) => !v)}
                      >
                        {copy.filters.onlyNonFavorites}
                      </button>

                      <button
                        type="button"
                        class="iu-chip"
                        data-on={onlyNoAvatar ? 'true' : 'false'}
                        onClick={() => setOnlyNoAvatar((v) => !v)}
                      >
                        {copy.filters.onlyNoAvatar}
                      </button>

                      <button
                        type="button"
                        class="iu-chip"
                        data-on={hidePrivate ? 'true' : 'false'}
                        onClick={() => setHidePrivate((v) => !v)}
                      >
                        {copy.filters.hidePrivate}
                      </button>

                      <button
                        type="button"
                        class="iu-chip"
                        onClick={() => {
                          if (selectedIds.size === filteredUsers.length && filteredUsers.length > 0) {
                            setSelectedIds(new Set());
                          } else {
                            setSelectedIds(new Set(filteredUsers.map((u) => u.id)));
                          }
                        }}
                      >
                        {selectedIds.size > 0 && selectedIds.size === filteredUsers.length
                          ? copy.filters.clearSelection
                          : `${copy.filters.selectVisible} (${filteredUsers.length})`}
                      </button>

                      {selectedIds.size > 0 && (
                        <button
                          type="button"
                          class="iu-chip"
                          onClick={() => void handleBulkProtect(activeTab !== 'whitelisted')}
                        >
                          <ShieldIcon size={13} />
                          <span>
                            {activeTab === 'whitelisted'
                              ? copy.filters.unprotectSelected
                              : copy.filters.protectSelected}
                          </span>
                        </button>
                      )}

                      {filteredUsers.length > 0 && (
                        <>
                          <button
                            type="button"
                            class="iu-chip"
                            onClick={async () => {
                              await navigator.clipboard.writeText(exportUsersAsTxt(filteredUsers));
                              showToast(copy.filters.copiedToast);
                            }}
                          >
                            {copy.filters.copyUsernames}
                          </button>
                          <button
                            type="button"
                            class="iu-chip"
                            onClick={() =>
                              triggerFileDownload(
                                `insta-unfollow-${activeTab}.csv`,
                                exportUsersAsCsv(filteredUsers),
                                'text/csv;charset=utf-8',
                              )
                            }
                          >
                            {copy.filters.exportCsv}
                          </button>
                          <button
                            type="button"
                            class="iu-chip"
                            onClick={() =>
                              triggerFileDownload(
                                `insta-unfollow-${activeTab}.json`,
                                exportUsersAsJson(filteredUsers),
                                'application/json;charset=utf-8',
                              )
                            }
                          >
                            {copy.filters.exportJson}
                          </button>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Virtualized Account List */}
                  <VirtualUserList
                    users={filteredUsers}
                    selectedIds={selectedIds}
                    whitelistedIds={whitelistSet}
                    copy={copy}
                    onToggleSelect={handleToggleSelect}
                    onToggleProtect={(u) => void handleToggleProtectSingle(u)}
                  />
                </>
              )}
            </main>
          )}

          {/* Live Queue / Bulk Action Dock */}
          <QueueDock
            copy={copy}
            activeTab={activeTab}
            selectedCount={selectedIds.size}
            queueState={queueState}
            queueConfig={prefs.queueConfig}
            showCoffeeBanner={showCoffeeBanner}
            onDismissCoffee={() =>
              void updatePrefs({
                coffeePromptDismissedUntil: Date.now() + 30 * 24 * 60 * 60 * 1000,
              })
            }
            onRequestStartQueue={handleStartQueue}
            onPauseQueue={() => controllerRef.current?.pause()}
            onResumeQueue={() => controllerRef.current?.resume()}
            onStopQueue={() => {
              controllerRef.current?.stopAndClear();
              if (session) void clearQueueState(session.userId);
            }}
            onMinimize={() => setIsMinimized(true)}
          />

          {/* Authorship & Open-Source Attribution Footer */}
          <footer class="iu-footer">
            <span>
              {copy.footer.credit} ·{' '}
              <a href={AUTHOR_WEBSITE_URL} target="_blank" rel="noopener noreferrer">
                diegooris.ch
              </a>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer">
                {copy.footer.source}
              </a>
              <a href={BUY_ME_A_COFFEE_URL} target="_blank" rel="noopener noreferrer">
                buymeacoffee.com/diegooris
              </a>
            </span>
          </footer>
        </div>
      </div>
    </div>
  );
}
