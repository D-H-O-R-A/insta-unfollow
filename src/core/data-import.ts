/**
 * Insta Unfollow — Official Instagram JSON Export Importer (Zero-API Mode)
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Supports official Meta data export files:
 * - followers_1.json, followers_2.json, ...
 * - following.json
 * - pending_follow_requests.json
 * Automatically repairs Meta's Latin-1 / UTF-8 mojibake in exported strings.
 */

import type { IgUser } from './types';

export function decodeInstagramMojibake(input: string): string {
  if (!input || !/[\u0080-\u00ff]/.test(input)) {
    return input;
  }
  try {
    const bytes = new Uint8Array(input.length);
    for (let i = 0; i < input.length; i++) {
      const code = input.charCodeAt(i);
      if (code > 255) return input;
      bytes[i] = code;
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return input;
  }
}

function extractUsernameFromHref(href?: string): string {
  if (!href) return '';
  try {
    const cleaned = href.replace(/\/+$/, '');
    const parts = cleaned.split('/');
    const last = parts[parts.length - 1] || '';
    return last.replace(/^_u$/, '') || parts[parts.length - 2] || '';
  } catch {
    return '';
  }
}

interface RawExportEntry {
  title?: string;
  string_list_data?: Array<{
    href?: string;
    value?: string;
    timestamp?: number;
  }>;
}

function parseEntries(entries: unknown[]): IgUser[] {
  const map = new Map<string, IgUser>();

  for (const item of entries) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as RawExportEntry;
    const first = Array.isArray(rec.string_list_data) ? rec.string_list_data[0] : undefined;

    const rawUsername =
      (first?.value && first.value.trim()) ||
      (rec.title && rec.title.trim()) ||
      extractUsernameFromHref(first?.href);

    const username = decodeInstagramMojibake(rawUsername || '').replace(/^@/, '').trim();
    if (!username) continue;

    // Imported JSON files from Meta omit numeric PKs; use normalized username key until resolved if needed
    const key = username.toLowerCase();
    if (!map.has(key)) {
      map.set(key, {
        id: `uname:${key}`,
        username,
        fullName: '',
        profilePicUrl: '',
        isVerified: false,
        isPrivate: false,
        isFavorite: false,
        hasAnonymousProfilePicture: false,
        latestReelMedia: 0,
      });
    }
  }

  return Array.from(map.values());
}

export interface ImportedDataBundle {
  followers: IgUser[];
  following: IgUser[];
  pendingRequests: IgUser[];
}

export function parseInstagramExportFiles(
  files: Array<{ name: string; content: string }>,
): ImportedDataBundle {
  const followersMap = new Map<string, IgUser>();
  const followingMap = new Map<string, IgUser>();
  const pendingMap = new Map<string, IgUser>();

  for (const file of files) {
    const lowerName = file.name.toLowerCase();
    let parsed: unknown;
    try {
      parsed = JSON.parse(file.content);
    } catch {
      continue;
    }

    if (Array.isArray(parsed)) {
      const users = parseEntries(parsed);
      const target = lowerName.includes('following')
        ? followingMap
        : lowerName.includes('pending')
          ? pendingMap
          : followersMap;
      for (const u of users) target.set(u.username.toLowerCase(), u);
      continue;
    }

    if (parsed && typeof parsed === 'object') {
      const obj = parsed as Record<string, unknown>;
      if (Array.isArray(obj.relationships_following)) {
        for (const u of parseEntries(obj.relationships_following)) {
          followingMap.set(u.username.toLowerCase(), u);
        }
      } else if (Array.isArray(obj.relationships_followers)) {
        for (const u of parseEntries(obj.relationships_followers)) {
          followersMap.set(u.username.toLowerCase(), u);
        }
      } else if (Array.isArray(obj.relationships_follow_requests_sent)) {
        for (const u of parseEntries(obj.relationships_follow_requests_sent)) {
          pendingMap.set(u.username.toLowerCase(), u);
        }
      }
    }
  }

  return {
    followers: Array.from(followersMap.values()),
    following: Array.from(followingMap.values()),
    pendingRequests: Array.from(pendingMap.values()),
  };
}
