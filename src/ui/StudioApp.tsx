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
import { filterAndSortUsers } from '../core/filters';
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
  AvatarFilter,
  IgSession,
  IgUser,
  Locale,
  PrivacyFilter,
  QueueActionType,
  QueueConfig,
  QueueState,
  RelationshipCategory,
  ScanProgress,
  ScanSpeedMode,
  SortMode,
  StoryFilter,
  ThemeMode,
  UserPreferences,
  VerifiedFilter,
} from '../core/types';
import { GUIDE_COPY } from '../i18n/guide-copy';
import { COPY, LOCALE_OPTIONS } from '../i18n/translations';
import {
  BrandMarkIcon,
  CloseIcon,
  CoffeeIcon,
  InfoCircleIcon,
  MinimizeIcon,
  SearchIcon,
  ShieldIcon,
} from './icons';
import { FirstTimeWalkthrough, InfoReferenceView } from './InteractiveGuide';
import { ContextDetectionGate, WelcomeLegalGate } from './OnboardingGate';
import { ProportionBar } from './ProportionBar';
import { BUY_ME_A_COFFEE_URL, QueueDock } from './QueueDock';
import { HistoryView, SettingsView } from './SettingsAndHistory';
import { VirtualUserList } from './VirtualUserList';

export const GITHUB_REPO_URL = 'https://github.com/D-H-O-R-A/insta-unfollow';
export const AUTHOR_WEBSITE_URL = 'https://diegooris.ch';

type ActiveView = RelationshipCategory | 'history' | 'settings' | 'info';

function detectHostTheme(): 'dark' | 'light' {
  try {
    const html = document.documentElement;
    if (html.classList.contains('_aa4d') || html.style.colorScheme === 'dark') {
      return 'dark';
    }
    const bg = window.getComputedStyle(document.body).backgroundColor;
    const match = bg.match(/\d+/g);
    if (match && match.length >= 3) {
      const lum =
        (Number(match[0]) * 299 + Number(match[1]) * 587 + Number(match[2]) * 114) / 1000;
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
  const [prefsLoaded, setPrefsLoaded] = useState(false);
  const [prefs, setPrefs] = useState<UserPreferences>(DEFAULT_PREFERENCES);
  const [reviewingLegal, setReviewingLegal] = useState(false);
  const [replayingTour, setReplayingTour] = useState(false);
  const [hostTheme, setHostTheme] = useState<'dark' | 'light'>(() => detectHostTheme());

  const [session, setSession] = useState<IgSession | null>(() => detectInstagramSession());
  const [snapshots, setSnapshots] = useState<AccountSnapshot[]>([]);
  const [whitelistMap, setWhitelistMap] = useState<Map<string, IgUser>>(() => new Map());
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [actions24h, setActions24h] = useState(0);

  const [activeTab, setActiveTab] = useState<ActiveView>('non_followers');

  // Rich API-powered filter & sort controls
  const [searchQuery, setSearchQuery] = useState('');
  const [verifiedFilter, setVerifiedFilter] = useState<VerifiedFilter>('hide_verified');
  const [privacyFilter, setPrivacyFilter] = useState<PrivacyFilter>('all');
  const [avatarFilter, setAvatarFilter] = useState<AvatarFilter>('all');
  const [storyFilter, setStoryFilter] = useState<StoryFilter>('all');
  const [hideFavorites, setHideFavorites] = useState(false);
  const [onlyNoFullName, setOnlyNoFullName] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('ig_recent');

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

  useEffect(() => {
    registerExternalToggle?.((forceOpen?: boolean) => {
      setIsMinimized(false);
      setIsOpen((prev) => (typeof forceOpen === 'boolean' ? forceOpen : !prev));
    });
  }, [registerExternalToggle]);

  useEffect(() => {
    const obs = new MutationObserver(() => setHostTheme(detectHostTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'style'] });
    return () => obs.disconnect();
  }, []);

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

  // Load preferences (and auto-open Welcome + Terms screen on very first install on Instagram)
  useEffect(() => {
    let mounted = true;
    getPreferences().then((loaded) => {
      if (!mounted) return;
      setPrefs(loaded);
      setPrefsLoaded(true);
      controllerRef.current?.updateConfig(loaded.queueConfig);
    });

    // Listen for preference changes made from the Popup (e.g. accepting terms or changing language)
    const storageListener = () => {
      void getPreferences().then((loaded) => {
        if (mounted) {
          setPrefs(loaded);
          controllerRef.current?.updateConfig(loaded.queueConfig);
        }
      });
    };
    if (ext?.storage?.onChanged) {
      ext.storage.onChanged.addListener(storageListener);
    }

    const unsub = controllerRef.current?.subscribe((nextQueue) => {
      if (!mounted) return;
      setQueueState(nextQueue);

      if (nextQueue.accountId) {
        void getAuditLogsForAccount(nextQueue.accountId).then((logs) => {
          if (mounted) setAuditLogs(logs);
        });
        void getActionsCountLast24h(nextQueue.accountId).then((cnt) => {
          if (mounted) setActions24h(cnt);
        });

        if (!nextQueue.dryRun) {
          const doneIds = new Set(
            nextQueue.items.filter((it) => it.status === 'done').map((it) => it.user.id),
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
      if (ext?.storage?.onChanged) {
        try {
          ext.storage.onChanged.removeListener(storageListener);
        } catch {
          // Ignore
        }
      }
    };
  }, []);

  const refreshAccountContext = useCallback(async () => {
    const detected = detectInstagramSession();
    if (!detected) {
      setSession(null);
      return;
    }

    setSession((prev) => (prev?.userId === detected.userId ? prev : detected));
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

  // Live login watcher when user is on Instagram login screen waiting to sign in
  useEffect(() => {
    if (!isOpen || session) return;
    const id = setInterval(() => {
      const detected = detectInstagramSession();
      if (detected) {
        void refreshAccountContext();
      }
    }, 2000);
    return () => clearInterval(id);
  }, [isOpen, session, refreshAccountContext]);

  // Runtime messages from Background Service Worker & Popup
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
        if (msg.command === 'GET_LIVE_STATUS') {
          const live = detectInstagramSession();
          sendResponse({
            isLoggedIn: Boolean(live?.userId),
            userId: live?.userId ?? null,
            username: sessionRef.current?.username ?? live?.username ?? null,
          });
          return false;
        }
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
        // Ignore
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

  // Sync mirror summary for Popup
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

  useEffect(() => {
    setSelectedIds(new Set());
    lastClickedIndexRef.current = null;
  }, [activeTab]);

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

    return filterAndSortUsers(base, {
      query: searchQuery,
      verifiedFilter: activeTab === 'whitelisted' ? 'all' : verifiedFilter,
      privacyFilter,
      avatarFilter,
      storyFilter,
      hideFavorites,
      onlyNoFullName,
      sortMode,
      excludeProtectedSet: activeTab === 'non_followers' ? whitelistSet : undefined,
    });
  }, [
    matrix,
    temporalDiff,
    whitelistMap,
    whitelistSet,
    activeTab,
    searchQuery,
    verifiedFilter,
    privacyFilter,
    avatarFilter,
    storyFilter,
    hideFavorites,
    onlyNoFullName,
    sortMode,
  ]);

  const resetAllFilters = () => {
    setSearchQuery('');
    setVerifiedFilter('hide_verified');
    setPrivacyFilter('all');
    setAvatarFilter('all');
    setStoryFilter('all');
    setHideFavorites(false);
    setOnlyNoFullName(false);
    setSortMode('ig_recent');
  };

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
        mode: prefs.scanSpeed,
        signal: ac.signal,
        onProgress: (loaded, page) => {
          setScanState((prev) => ({
            ...prev,
            phase: 'followers',
            followersLoaded: loaded,
            currentPage: page,
            cooldownSec: undefined,
          }));
        },
        onCooldown: (sec, loaded) => {
          setScanState((prev) => ({
            ...prev,
            phase: 'cooldown',
            followersLoaded: loaded,
            cooldownSec: sec,
          }));
        },
      });

      const following = await fetchAllConnections(liveSession, 'following', {
        mode: prefs.scanSpeed,
        signal: ac.signal,
        onProgress: (loaded, page) => {
          setScanState((prev) => ({
            ...prev,
            phase: 'following',
            followingLoaded: loaded,
            currentPage: page,
            cooldownSec: undefined,
          }));
        },
        onCooldown: (sec, loaded) => {
          setScanState((prev) => ({
            ...prev,
            phase: 'cooldown',
            followingLoaded: loaded,
            cooldownSec: sec,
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
      showToast('JSON inválido.');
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
      showToast(`@${user.username}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Error');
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
  const copy = COPY[prefs.locale] || COPY.en;
  const guide = GUIDE_COPY[prefs.locale] || GUIDE_COPY.en;

  const isOnInstagramDomain =
    typeof window !== 'undefined' && window.location.hostname === 'www.instagram.com';
  const termsAccepted = Boolean(prefs.acceptedLegalAt) && !reviewingLegal;
  const shouldShowTour = !prefs.completedTutorialAt || replayingTour;
  const isScanning =
    scanState.phase === 'followers' ||
    scanState.phase === 'following' ||
    scanState.phase === 'cooldown';
  const showCoffeeBanner = Date.now() > prefs.coffeePromptDismissedUntil;

  // Minimized Floating Pill (keeps Buy Me a Coffee button visible!)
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
          <a
            href={BUY_ME_A_COFFEE_URL}
            target="_blank"
            rel="noopener noreferrer"
            class="iu-btn-coffee"
            title="Buy me a coffee"
          >
            <CoffeeIcon size={13} />
            <span>Coffee</span>
          </a>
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

  if (!isOpen || !prefsLoaded) {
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
          {/* Top Bar — Always shows Brand, Session Status, 5-Language Switcher & Buy Me a Coffee */}
          <header class="iu-topbar">
            <div class="iu-brand">
              <BrandMarkIcon size={24} />
              <span class="iu-brand-title">{copy.brand}</span>
              {termsAccepted && session && (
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
              {termsAccepted && session && !shouldShowTour && (
                <button
                  type="button"
                  class="iu-btn iu-btn-ghost iu-btn-sm"
                  onClick={() => setReplayingTour(true)}
                  title={guide.openTourBtn}
                >
                  <InfoCircleIcon size={14} />
                  <span>{guide.openTourBtn}</span>
                </button>
              )}

              {/* Always-Visible Buy Me a Coffee Button */}
              <a
                href={BUY_ME_A_COFFEE_URL}
                target="_blank"
                rel="noopener noreferrer"
                class="iu-btn-coffee"
              >
                <CoffeeIcon size={14} />
                <span>{copy.coffee.button}</span>
              </a>

              {/* 5-Language Selector (PT-BR, EN, ES, ZH-CN, RU) */}
              <select
                class="iu-select-compact"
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

              <button
                type="button"
                class="iu-btn iu-btn-ghost iu-btn-sm"
                onClick={cycleTheme}
                title="Theme: Auto / Dark / Light"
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
                aria-label="Close"
              >
                <CloseIcon />
              </button>
            </div>
          </header>

          {/* STAGE 1: Welcome + Terms of Use & Privacy Policy Consent */}
          {!termsAccepted ? (
            <WelcomeLegalGate
              copy={copy}
              onAcceptLegal={() => {
                setReviewingLegal(false);
                void updatePrefs({ acceptedLegalAt: Date.now() });
                void refreshAccountContext();
              }}
            />
          ) : /* STAGE 2: Verify user is on www.instagram.com */ !isOnInstagramDomain ? (
            <ContextDetectionGate
              copy={copy}
              isOnInstagram={false}
              onOpenInstagram={() => {
                window.location.href = 'https://www.instagram.com/?iu_studio=1';
              }}
            />
          ) : /* STAGE 3: Verify user is signed in on Instagram */ !session ? (
            <ContextDetectionGate
              copy={copy}
              isOnInstagram={true}
              onRecheckLogin={() => void refreshAccountContext()}
            />
          ) : /* STAGE 3.5: First-Time Interactive Step-by-Step Walkthrough (with Skip) */ shouldShowTour ? (
            <FirstTimeWalkthrough
              copy={copy}
              guide={guide}
              onFinishOrSkip={() => {
                setReplayingTour(false);
                void updatePrefs({ completedTutorialAt: Date.now() });
              }}
            />
          ) : (
            /* STAGE 4: Authenticated on Instagram -> Gradual Safe Scan & Rich API Filters */
            <>
              <main class="iu-body">
                {/* Hero Scope & Gradual Safe Scan Controls */}
                <div class="iu-hero-row">
                  <div class="iu-hero-meta">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h1>{session.username ? `@${session.username}` : copy.subtitle}</h1>
                      <span class="iu-pill iu-pill-safe">{copy.onboarding.readyBadge}</span>
                    </div>

                    <div class="iu-hero-sub">
                      {scanState.phase === 'cooldown' ? (
                        <span class="iu-num" style={{ color: 'var(--warn-ink)' }}>
                          {copy.scan.scanningCooldown(
                            scanState.cooldownSec ?? 5,
                            scanState.followersLoaded + scanState.followingLoaded,
                          )}
                        </span>
                      ) : isScanning ? (
                        <span class="iu-num">
                          {scanState.phase === 'followers'
                            ? copy.scan.scanningFollowers(
                                scanState.followersLoaded,
                                scanState.currentPage,
                              )
                            : copy.scan.scanningFollowing(
                                scanState.followingLoaded,
                                scanState.currentPage,
                              )}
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
                              {copy.scan.lostSinceLast(temporalDiff.lostFollowers.length)}
                            </button>
                          )}
                        </>
                      ) : (
                        <span>{copy.scan.gradualMode}</span>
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
                      {copy.scan.importJsonBtn}
                    </button>

                    {isScanning ? (
                      <button
                        type="button"
                        class="iu-btn iu-btn-danger"
                        onClick={() => scanAbortRef.current?.abort()}
                      >
                        {copy.scan.cancelScan}
                      </button>
                    ) : (
                      <button
                        type="button"
                        class="iu-btn iu-btn-primary"
                        onClick={() => void handleStartApiScan()}
                      >
                        {currentSnapshot ? copy.scan.rescanBtn : copy.scan.scanGradualBtn}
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
                  <nav class="iu-tabs" aria-label="Categories">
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
                        ['info', null],
                      ] as Array<[ActiveView, number | null]>
                    ).map(([tabKey, count]) => (
                      <button
                        key={tabKey}
                        type="button"
                        class="iu-tab"
                        data-active={activeTab === tabKey ? 'true' : 'false'}
                        onClick={() => setActiveTab(tabKey)}
                      >
                        <span>{tabKey === 'info' ? guide.tabLabel : copy.tabs[tabKey]}</span>
                        {count !== null && <span class="iu-tab-count">{count}</span>}
                      </button>
                    ))}
                  </nav>
                </div>

                {/* Tab Content */}
                {activeTab === 'info' ? (
                  <InfoReferenceView
                    guide={guide}
                    onReplayWalkthrough={() => setReplayingTour(true)}
                  />
                ) : activeTab === 'settings' ? (
                  <SettingsView
                    copy={copy}
                    scanSpeed={prefs.scanSpeed}
                    config={prefs.queueConfig}
                    onChangeScanSpeed={(mode: ScanSpeedMode) => void updatePrefs({ scanSpeed: mode })}
                    onChange={(nextCfg: QueueConfig) => void updatePrefs({ queueConfig: nextCfg })}
                    onReviewLegal={() => setReviewingLegal(true)}
                  />
                ) : activeTab === 'history' ? (
                  <HistoryView
                    copy={copy}
                    logs={auditLogs}
                    onFollowBackSingle={(u) => void handleFollowBackSingle(u)}
                  />
                ) : !currentSnapshot && activeTab !== 'whitelisted' ? (
                  <div class="iu-empty">
                    <h2>{copy.scan.emptyScanTitle}</h2>
                    <p>{copy.scan.emptyScanBody}</p>
                  </div>
                ) : (
                  <>
                    {/* Search, Full API Metadata Filters, Sorting & Bulk Toolbar */}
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
                        <select
                          class="iu-select-compact"
                          value={verifiedFilter}
                          onChange={(e) =>
                            setVerifiedFilter(
                              (e.currentTarget as HTMLSelectElement).value as VerifiedFilter,
                            )
                          }
                        >
                          <option value="hide_verified">{copy.filters.hideVerified}</option>
                          <option value="all">{copy.filters.verifiedAll}</option>
                          <option value="only_verified">{copy.filters.onlyVerified}</option>
                        </select>

                        <select
                          class="iu-select-compact"
                          value={privacyFilter}
                          onChange={(e) =>
                            setPrivacyFilter(
                              (e.currentTarget as HTMLSelectElement).value as PrivacyFilter,
                            )
                          }
                        >
                          <option value="all">{copy.filters.privacyAll}</option>
                          <option value="public_only">{copy.filters.publicOnly}</option>
                          <option value="private_only">{copy.filters.privateOnly}</option>
                        </select>

                        <select
                          class="iu-select-compact"
                          value={avatarFilter}
                          onChange={(e) =>
                            setAvatarFilter(
                              (e.currentTarget as HTMLSelectElement).value as AvatarFilter,
                            )
                          }
                        >
                          <option value="all">{copy.filters.avatarAll}</option>
                          <option value="no_avatar">{copy.filters.onlyNoAvatar}</option>
                          <option value="with_avatar">{copy.filters.withAvatarOnly}</option>
                        </select>

                        <select
                          class="iu-select-compact"
                          value={storyFilter}
                          onChange={(e) =>
                            setStoryFilter(
                              (e.currentTarget as HTMLSelectElement).value as StoryFilter,
                            )
                          }
                        >
                          <option value="all">{copy.filters.storyAll}</option>
                          <option value="active_story">{copy.filters.activeStoryOnly}</option>
                          <option value="no_story">{copy.filters.noStoryOnly}</option>
                        </select>

                        <select
                          class="iu-select-compact"
                          value={sortMode}
                          onChange={(e) =>
                            setSortMode((e.currentTarget as HTMLSelectElement).value as SortMode)
                          }
                        >
                          <option value="ig_recent">{copy.filters.sortIgRecent}</option>
                          <option value="ig_oldest">{copy.filters.sortIgOldest}</option>
                          <option value="username_asc">{copy.filters.sortUserAsc}</option>
                          <option value="username_desc">{copy.filters.sortUserDesc}</option>
                          <option value="name_asc">{copy.filters.sortNameAsc}</option>
                        </select>
                      </div>
                    </div>

                    {/* Secondary Quick Chips & Selection / Export Controls */}
                    <div class="iu-toolbar" style={{ marginTop: '-4px' }}>
                      <div class="iu-chip-group">
                        <button
                          type="button"
                          class="iu-chip"
                          data-on={hideFavorites ? 'true' : 'false'}
                          onClick={() => setHideFavorites((v) => !v)}
                        >
                          {copy.filters.hideFavorites}
                        </button>

                        <button
                          type="button"
                          class="iu-chip"
                          data-on={onlyNoFullName ? 'true' : 'false'}
                          onClick={() => setOnlyNoFullName((v) => !v)}
                        >
                          {copy.filters.onlyNoFullName}
                        </button>

                        <button
                          type="button"
                          class="iu-chip"
                          onClick={resetAllFilters}
                        >
                          {copy.filters.resetFilters}
                        </button>
                      </div>

                      <div class="iu-chip-group">
                        <button
                          type="button"
                          class="iu-chip"
                          onClick={() => {
                            if (
                              selectedIds.size === filteredUsers.length &&
                              filteredUsers.length > 0
                            ) {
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
                              CSV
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
                              JSON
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
            </>
          )}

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
