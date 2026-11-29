/**
 * Insta Unfollow — Dynamic Instagram Web API v1 Client
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Security & Privacy Guarantee:
 * - Zero hardcoded session IDs, user IDs, CSRF tokens, or account names.
 * - Dynamically detects whichever user is logged into www.instagram.com in the local browser.
 * - All requests execute same-origin inside https://www.instagram.com with credentials: 'include'.
 */

import type { IgSession, IgUser, ScanSpeedMode } from './types';

const IG_API_BASE = 'https://www.instagram.com/api/v1';
const DEFAULT_WEB_APP_ID = '936619743392459';
const DEFAULT_ASBD_ID = '359341';

export class IgRateLimitError extends Error {
  public readonly status: number;
  public readonly isCheckpoint: boolean;
  public readonly isFeedbackRequired: boolean;

  constructor(
    message: string,
    status: number,
    opts: { isCheckpoint?: boolean; isFeedbackRequired?: boolean } = {},
  ) {
    super(message);
    this.name = 'IgRateLimitError';
    this.status = status;
    this.isCheckpoint = Boolean(opts.isCheckpoint);
    this.isFeedbackRequired = Boolean(opts.isFeedbackRequired);
  }
}

export function readCookie(name: string, cookieStr: string = document.cookie): string | null {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = cookieStr.match(new RegExp(`(?:^|;\\s*)${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

/**
 * Extracts dynamic Instagram web configuration embedded in page JSON scripts
 * without touching any user credentials or executing page scripts.
 */
function extractPageConfig(): {
  appId: string;
  asbdId: string;
  igAjax?: string;
  username?: string;
  fullName?: string;
  profilePicUrl?: string;
} {
  let appId = DEFAULT_WEB_APP_ID;
  let asbdId = DEFAULT_ASBD_ID;
  let igAjax: string | undefined;
  let username: string | undefined;
  let fullName: string | undefined;
  let profilePicUrl: string | undefined;

  try {
    const scripts = document.querySelectorAll('script[type="application/json"]');
    for (let i = 0; i < scripts.length; i++) {
      const text = scripts[i].textContent || '';
      if (!text) continue;

      if (!igAjax && text.includes('"server_revision"')) {
        const revMatch = text.match(/"server_revision"\s*:\s*(\d+)/);
        if (revMatch) igAjax = revMatch[1];
      }

      if (text.includes('"X-IG-App-ID"')) {
        const appMatch = text.match(/"X-IG-App-ID"\s*:\s*"(\d+)"/);
        if (appMatch) appId = appMatch[1];
      }

      if (!username && text.includes('"PolarisViewer"')) {
        const uMatch = text.match(/"username"\s*:\s*"([^"]+)"/);
        const fnMatch = text.match(/"full_name"\s*:\s*"([^"]*)"/);
        const picMatch = text.match(/"profile_pic_url"\s*:\s*"([^"]+)"/);
        if (uMatch) username = JSON.parse(`"${uMatch[1]}"`);
        if (fnMatch) fullName = JSON.parse(`"${fnMatch[1]}"`);
        if (picMatch) profilePicUrl = JSON.parse(`"${picMatch[1]}"`);
      }
    }
  } catch {
    // Non-fatal: safe defaults remain active
  }

  return { appId, asbdId, igAjax, username, fullName, profilePicUrl };
}

/**
 * Detects the active logged-in Instagram session dynamically from the current browser tab.
 * Returns null if no user is currently authenticated on Instagram Web.
 */
export function detectInstagramSession(): IgSession | null {
  if (typeof document === 'undefined' || location.hostname !== 'www.instagram.com') {
    return null;
  }

  const userId = readCookie('ds_user_id');
  const csrfToken = readCookie('csrftoken');

  if (!userId || !csrfToken) {
    return null;
  }

  let wwwClaim = '0';
  try {
    wwwClaim = window.sessionStorage.getItem('www-claim-v2') || '0';
  } catch {
    wwwClaim = '0';
  }

  const pageCfg = extractPageConfig();

  return {
    userId: userId.trim(),
    csrfToken: csrfToken.trim(),
    appId: pageCfg.appId,
    asbdId: pageCfg.asbdId,
    wwwClaim,
    igAjax: pageCfg.igAjax,
    username: pageCfg.username,
    fullName: pageCfg.fullName,
    profilePicUrl: pageCfg.profilePicUrl,
  };
}

function buildHeaders(session: IgSession, extra: Record<string, string> = {}): Record<string, string> {
  // Always refresh CSRF token and www-claim right before firing in case Instagram rotated them
  const liveCsrf = readCookie('csrftoken') || session.csrfToken;
  let liveClaim = session.wwwClaim;
  try {
    liveClaim = window.sessionStorage.getItem('www-claim-v2') || liveClaim || '0';
  } catch {
    // Ignore storage access errors
  }

  const headers: Record<string, string> = {
    Accept: '*/*',
    'X-CSRFToken': liveCsrf,
    'X-IG-App-ID': session.appId,
    'X-ASBD-ID': session.asbdId,
    'X-IG-WWW-Claim': liveClaim,
    'X-Requested-With': 'XMLHttpRequest',
    ...extra,
  };

  if (session.igAjax) {
    headers['X-Instagram-AJAX'] = session.igAjax;
  }

  return headers;
}

async function igRequest<T = Record<string, unknown>>(
  session: IgSession,
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const customHeaders = (init.headers as Record<string, string> | undefined) || {};
  const response = await window.fetch(`${IG_API_BASE}${path}`, {
    credentials: 'include',
    ...init,
    headers: buildHeaders(session, customHeaders),
  });

  // Persist updated www-claim if Instagram rotates it
  const updatedClaim = response.headers.get('x-ig-set-www-claim');
  if (updatedClaim) {
    session.wwwClaim = updatedClaim;
    try {
      window.sessionStorage.setItem('www-claim-v2', updatedClaim);
    } catch {
      // Ignore
    }
  }

  let data: Record<string, unknown> = {};
  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      data = {};
    }
  }

  const msg = String(data.message || '');
  const isFeedback = msg === 'feedback_required' || Boolean(data.spam);
  const isCheckpoint = msg === 'checkpoint_required' || msg === 'challenge_required';

  if (response.status === 429 || response.status === 403 || isFeedback || isCheckpoint) {
    throw new IgRateLimitError(
      String(data.feedback_message || data.message || `HTTP ${response.status}`),
      response.status,
      { isCheckpoint, isFeedbackRequired: isFeedback },
    );
  }

  if (!response.ok || (data.status && data.status !== 'ok')) {
    throw new Error(
      String(data.message || `Resposta inesperada do Instagram (HTTP ${response.status})`),
    );
  }

  return data as T;
}

export function normalizeIgUser(raw: Record<string, unknown>, orderIndex = 0): IgUser {
  const id = String(raw.pk ?? raw.id ?? raw.pk_id ?? raw.strong_id__ ?? '');
  const picUrl = String(raw.profile_pic_url ?? '');
  const isAnonPic =
    Boolean(raw.has_anonymous_profile_picture) ||
    (!raw.profile_pic_id && picUrl.includes('44884218_345707102882519'));

  return {
    id,
    username: String(raw.username ?? ''),
    fullName: String(raw.full_name ?? ''),
    profilePicUrl: picUrl,
    isVerified: Boolean(raw.is_verified),
    isPrivate: Boolean(raw.is_private),
    isFavorite: Boolean(raw.is_favorite),
    hasAnonymousProfilePicture: isAnonPic,
    latestReelMedia: Number(raw.latest_reel_media ?? 0),
    accountBadgesCount: Array.isArray(raw.account_badges) ? raw.account_badges.length : 0,
    orderIndex,
  };
}

/**
 * Enriches the detected session with current profile info (@username, avatar, counts)
 * for the currently authenticated user.
 */
export async function hydrateSessionProfile(session: IgSession): Promise<IgSession> {
  try {
    const res = await igRequest<{
      user?: Record<string, unknown>;
    }>(session, `/users/${encodeURIComponent(session.userId)}/info/`, {
      method: 'GET',
    });

    if (res.user) {
      return {
        ...session,
        username: String(res.user.username || session.username || ''),
        fullName: String(res.user.full_name || session.fullName || ''),
        profilePicUrl: String(res.user.profile_pic_url || session.profilePicUrl || ''),
        followerCount:
          typeof res.user.follower_count === 'number'
            ? res.user.follower_count
            : session.followerCount,
        followingCount:
          typeof res.user.following_count === 'number'
            ? res.user.following_count
            : session.followingCount,
      };
    }
  } catch {
    // Fallback cleanly to DOM-extracted metadata if /users/{id}/info/ is throttled
  }
  return session;
}

export interface FetchListOptions {
  mode?: ScanSpeedMode;
  pageSize?: number;
  minPageDelayMs?: number;
  maxPageDelayMs?: number;
  breatherEveryPages?: number;
  breatherMinMs?: number;
  breatherMaxMs?: number;
  signal?: AbortSignal;
  onProgress?: (loadedCount: number, page: number) => void;
  onCooldown?: (remainingSec: number, loadedCount: number) => void;
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('Operação cancelada pelo usuário.', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Operação cancelada pelo usuário.', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

/**
 * Paginates gradually through /friendships/{userId}/followers/ or /following/ until exhausted.
 * Includes strict cursor loop protection, non-linear jitter between pages, and automatic
 * anti-rate-limit breather pauses every N pages.
 */
export async function fetchAllConnections(
  session: IgSession,
  kind: 'followers' | 'following',
  options: FetchListOptions = {},
): Promise<IgUser[]> {
  const mode: ScanSpeedMode = options.mode ?? 'gradual';
  const defaultPageSize =
    mode === 'gradual' ? (kind === 'following' ? 50 : 24) : kind === 'following' ? 100 : 50;
  const pageSize = options.pageSize ?? defaultPageSize;

  const minDelay = options.minPageDelayMs ?? (mode === 'gradual' ? 1500 : 950);
  const maxDelay = options.maxPageDelayMs ?? (mode === 'gradual' ? 2800 : 1750);
  const breatherEvery = options.breatherEveryPages ?? (mode === 'gradual' ? 8 : 16);
  const breatherMin = options.breatherMinMs ?? (mode === 'gradual' ? 7000 : 4000);
  const breatherMax = options.breatherMaxMs ?? (mode === 'gradual' ? 11000 : 7000);

  const collected = new Map<string, IgUser>();
  const visitedCursors = new Set<string>();
  let cursor: string | null = null;
  let page = 0;
  let orderCounter = 0;

  while (true) {
    if (options.signal?.aborted) {
      throw new DOMException('Varredura interrompida pelo usuário.', 'AbortError');
    }

    const params = new URLSearchParams({ count: String(pageSize) });
    if (cursor) {
      params.set('max_id', cursor);
    }

    const data = await igRequest<{
      users?: Record<string, unknown>[];
      next_max_id?: string | null;
      has_more?: boolean;
      big_list?: boolean;
      should_limit_list_of_followers?: boolean;
    }>(session, `/friendships/${encodeURIComponent(session.userId)}/${kind}/?${params.toString()}`, {
      method: 'GET',
    });

    const rawUsers = Array.isArray(data.users) ? data.users : [];
    for (const raw of rawUsers) {
      const normalized = normalizeIgUser(raw, orderCounter++);
      if (normalized.id && normalized.username) {
        collected.set(normalized.id, normalized);
      }
    }

    page += 1;
    options.onProgress?.(collected.size, page);

    const nextCursor = data.next_max_id ? String(data.next_max_id) : null;
    const hasMore = data.has_more !== false && Boolean(nextCursor);

    if (!hasMore || !nextCursor) {
      break;
    }

    if (visitedCursors.has(nextCursor)) {
      throw new Error(
        `Paginação repetida detectada em ${kind} (página ${page}). Interrompido por segurança.`,
      );
    }

    visitedCursors.add(nextCursor);
    cursor = nextCursor;

    // Periodic anti-rate-limit breather pause every N pages
    if (breatherEvery > 0 && page % breatherEvery === 0 && breatherMin >= 1000) {
      const breatherTotalMs = Math.round(
        breatherMin + Math.random() * Math.max(0, breatherMax - breatherMin),
      );
      let remainingSec = Math.ceil(breatherTotalMs / 1000);
      while (remainingSec > 0) {
        options.onCooldown?.(remainingSec, collected.size);
        await sleepWithAbort(Math.min(1000, remainingSec * 1000), options.signal);
        remainingSec -= 1;
      }
      options.onProgress?.(collected.size, page);
    } else {
      const u = (Math.random() + Math.random()) / 2;
      const jitter = Math.round(minDelay + u * Math.max(0, maxDelay - minDelay));
      await sleepWithAbort(jitter, options.signal);
    }
  }

  return Array.from(collected.values());
}

/**
 * Resolves a numeric Instagram PK when an account was loaded via JSON export (uname:<username>).
 */
export async function resolveNumericUserId(session: IgSession, user: IgUser): Promise<string> {
  if (user.id && /^\d+$/.test(user.id)) {
    return user.id;
  }

  const res = await igRequest<{
    data?: { user?: { id?: string } };
  }>(session, `/users/web_profile_info/?username=${encodeURIComponent(user.username)}`, {
    method: 'GET',
  });

  const numericId = res.data?.user?.id;
  if (!numericId || !/^\d+$/.test(String(numericId))) {
    throw new Error(`Não foi possível localizar o ID numérico de @${user.username}.`);
  }
  return String(numericId);
}

/**
 * POST /api/v1/friendships/destroy/{targetUserId}/
 * Unfollows an account (or cancels a pending outgoing follow request).
 */
export async function unfollowAccount(session: IgSession, targetUserId: string): Promise<void> {
  const body = new URLSearchParams({
    container_module: 'profile',
    nav_chain: 'PolarisProfileRoot:profilePage:1:via_cold_start',
    user_id: String(targetUserId),
  });

  await igRequest(
    session,
    `/friendships/destroy/${encodeURIComponent(targetUserId)}/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    },
  );
}

/**
 * POST /api/v1/friendships/remove_follower/{targetUserId}/
 * Removes a follower from the current user's account without blocking them.
 */
export async function removeFollowerAccount(session: IgSession, targetUserId: string): Promise<void> {
  const body = new URLSearchParams({
    container_module: 'self_followers',
    user_id: String(targetUserId),
  });

  await igRequest(
    session,
    `/friendships/remove_follower/${encodeURIComponent(targetUserId)}/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    },
  );
}

/**
 * POST /api/v1/friendships/create/{targetUserId}/
 * Follows an account back (used for Undo in Audit History or Following Back fans).
 */
export async function followAccount(session: IgSession, targetUserId: string): Promise<void> {
  const body = new URLSearchParams({
    container_module: 'profile',
    nav_chain: 'PolarisProfileRoot:profilePage:1:via_cold_start',
    user_id: String(targetUserId),
  });

  await igRequest(
    session,
    `/friendships/create/${encodeURIComponent(targetUserId)}/`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: body.toString(),
    },
  );
}
