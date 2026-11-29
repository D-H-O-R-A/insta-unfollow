/**
 * Insta Unfollow — Core Engine, Filters & Multilingual Test Suite
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import { describe, expect, it, vi } from 'vitest';
import { decodeInstagramMojibake, parseInstagramExportFiles } from '../src/core/data-import';
import { filterAndSortUsers, normalizeSearchText } from '../src/core/filters';
import {
  fetchAllConnections,
  IgRateLimitError,
  normalizeIgUser,
  readCookie,
} from '../src/core/ig-api';
import { computeHumanJitterMs } from '../src/core/queue-engine';
import {
  buildRelationshipMatrix,
  computeSnapshotDiff,
  exportUsersAsCsv,
} from '../src/core/snapshot-diff';
import type { AccountSnapshot, IgSession, IgUser } from '../src/core/types';
import { GUIDE_COPY } from '../src/i18n/guide-copy';
import { COPY, LOCALE_OPTIONS } from '../src/i18n/translations';

function makeUser(id: string, username: string, extra: Partial<IgUser> = {}): IgUser {
  return {
    id,
    username,
    fullName: `Name ${username}`,
    profilePicUrl: '',
    isVerified: false,
    isPrivate: false,
    isFavorite: false,
    hasAnonymousProfilePicture: false,
    latestReelMedia: 0,
    ...extra,
  };
}

describe('Insta Unfollow — Core Engine, API Filters & 5-Locale Suite', () => {
  it('provides complete translations and legal onboarding copy across all 5 languages', () => {
    expect(LOCALE_OPTIONS.map((o) => o.code)).toEqual(['pt_BR', 'en', 'es', 'zh_CN', 'ru']);
    for (const opt of LOCALE_OPTIONS) {
      const dict = COPY[opt.code];
      expect(dict.onboarding.welcomeTitle.length).toBeGreaterThan(5);
      expect(dict.onboarding.termsPoints.length).toBeGreaterThanOrEqual(4);
      expect(dict.onboarding.privacyPoints.length).toBeGreaterThanOrEqual(4);
      expect(dict.coffee.button.length).toBeGreaterThan(3);

      const guide = GUIDE_COPY[opt.code];
      expect(guide.skipBtn.length).toBeGreaterThan(2);
      expect(guide.steps.protect.bullets.length).toBeGreaterThanOrEqual(3);
      expect(guide.steps.unfollow.bullets.length).toBeGreaterThanOrEqual(3);
      expect(guide.infoPage.cards.length).toBeGreaterThanOrEqual(6);
    }
  });

  it('normalizes stylized Instagram small-caps and filters/sorts all API metadata fields', () => {
    expect(normalizeSearchText('Mᴀᴛʜᴇᴜs Hᴇɴʀɪǫᴜᴇ')).toBe('matheus henrique');

    const u1 = makeUser('1', 'zeta_ghost', {
      fullName: '',
      hasAnonymousProfilePicture: true,
      isPrivate: true,
      latestReelMedia: 0,
      orderIndex: 0,
    });
    const u2 = makeUser('2', 'alpha_creator', {
      fullName: 'Mᴀᴛʜᴇᴜs Hᴇɴʀɪǫᴜᴇ',
      isVerified: true,
      latestReelMedia: 1700000100,
      orderIndex: 1,
    });
    const u3 = makeUser('3', 'bravo_studio', {
      fullName: 'Bravo Studio',
      isPrivate: false,
      latestReelMedia: 1700000200,
      orderIndex: 2,
    });

    // Search stylized Unicode name using plain ASCII
    const byStylizedName = filterAndSortUsers([u1, u2, u3], {
      query: 'matheus',
      verifiedFilter: 'all',
      privacyFilter: 'all',
      avatarFilter: 'all',
      storyFilter: 'all',
      hideFavorites: false,
      onlyNoFullName: false,
      sortMode: 'ig_recent',
    });
    expect(byStylizedName.map((u) => u.username)).toEqual(['alpha_creator']);

    // Filter ghost accounts (no profile photo + empty display name)
    const ghosts = filterAndSortUsers([u1, u2, u3], {
      query: '',
      verifiedFilter: 'hide_verified',
      privacyFilter: 'private_only',
      avatarFilter: 'no_avatar',
      storyFilter: 'no_story',
      hideFavorites: false,
      onlyNoFullName: true,
      sortMode: 'ig_recent',
    });
    expect(ghosts.map((u) => u.username)).toEqual(['zeta_ghost']);

    // Sort A -> Z hiding verified
    const sortedAz = filterAndSortUsers([u1, u2, u3], {
      query: '',
      verifiedFilter: 'hide_verified',
      privacyFilter: 'all',
      avatarFilter: 'all',
      storyFilter: 'all',
      hideFavorites: false,
      onlyNoFullName: false,
      sortMode: 'username_asc',
    });
    expect(sortedAz.map((u) => u.username)).toEqual(['bravo_studio', 'zeta_ghost']);
  });

  it('parses dynamic cookies cleanly without leaking neighboring values', () => {
    const cookieHeader = 'mid=abc123; ds_user_id=99887766; csrftoken=tok_xyz%2B1; rur=VCN';
    expect(readCookie('ds_user_id', cookieHeader)).toBe('99887766');
    expect(readCookie('csrftoken', cookieHeader)).toBe('tok_xyz+1');
    expect(readCookie('nonexistent', cookieHeader)).toBeNull();
  });

  it('normalizes Instagram API v1 user records accurately', () => {
    const u = normalizeIgUser(
      {
        pk: '445566',
        username: 'studio_zurich',
        full_name: 'Studio Zürich',
        is_verified: true,
        is_private: false,
        is_favorite: true,
        has_anonymous_profile_picture: false,
        latest_reel_media: 1700000000,
      },
      7,
    );
    expect(u.id).toBe('445566');
    expect(u.orderIndex).toBe(7);
    expect(u.isVerified).toBe(true);
    expect(u.isFavorite).toBe(true);
  });

  it('reconciles relationship matrix and temporal snapshot diffs mathematically', () => {
    const alice = makeUser('1', 'alice');
    const bruno = makeUser('2', 'bruno');
    const clara = makeUser('3', 'clara');
    const daniel = makeUser('4', 'daniel');

    const prev: AccountSnapshot = {
      id: 's1',
      accountId: '999',
      createdAt: 1000,
      source: 'api',
      followers: [alice, bruno, clara],
      following: [alice, bruno, daniel],
    };

    const curr: AccountSnapshot = {
      id: 's2',
      accountId: '999',
      createdAt: 2000,
      source: 'api',
      followers: [alice, clara],
      following: [alice, bruno, daniel],
    };

    const matrix = buildRelationshipMatrix(curr);
    expect(matrix.following.length).toBe(matrix.mutuals.length + matrix.nonFollowers.length);

    const diff = computeSnapshotDiff(prev, curr);
    expect(diff.lostFollowers.map((u) => u.username)).toEqual(['bruno']);
    expect(exportUsersAsCsv(matrix.nonFollowers).split('\n')).toHaveLength(3);
  });

  it('decodes Meta UTF-8 mojibake and parses official JSON export formats', () => {
    expect(decodeInstagramMojibake('Jo\u00c3\u00a3o Concei\u00c3\u00a7\u00c3\u00a3o')).toBe(
      'João Conceição',
    );

    const bundle = parseInstagramExportFiles([
      {
        name: 'followers_1.json',
        content: JSON.stringify([
          { string_list_data: [{ value: 'maria_silva', timestamp: 1 }] },
        ]),
      },
    ]);
    expect(bundle.followers.map((u) => u.username)).toEqual(['maria_silva']);
  });

  it('aborts pagination safely on repeated cursors and surfaces 429 rate limits', async () => {
    const mockSession: IgSession = {
      userId: '1001',
      csrfToken: 'csrf_test',
      appId: '936619743392459',
      asbdId: '359341',
      wwwClaim: '0',
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({
        status: 'ok',
        users: [{ pk: '10', username: 'loop_user' }],
        has_more: true,
        next_max_id: 'SAME_CURSOR',
      }),
    });

    vi.stubGlobal('window', {
      fetch: fetchMock,
      sessionStorage: { getItem: () => '0', setItem: () => {} },
    });
    vi.stubGlobal('document', { cookie: 'csrftoken=csrf_test; ds_user_id=1001' });

    await expect(
      fetchAllConnections(mockSession, 'following', {
        minPageDelayMs: 1,
        maxPageDelayMs: 2,
        breatherEveryPages: 0,
      }),
    ).rejects.toThrow(/Paginação repetida/);

    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 429,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ message: 'feedback_required', spam: true }),
    });

    await expect(
      fetchAllConnections(mockSession, 'followers', {
        minPageDelayMs: 1,
        maxPageDelayMs: 2,
        breatherEveryPages: 0,
      }),
    ).rejects.toBeInstanceOf(IgRateLimitError);

    vi.unstubAllGlobals();
  });

  it('generates bounded human jitter respecting safety floors', () => {
    expect(computeHumanJitterMs(100, 200)).toBeGreaterThanOrEqual(2500);
  });
});
