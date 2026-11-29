/**
 * Insta Unfollow — Core Engine Unit Test Suite
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import { describe, expect, it, vi } from 'vitest';
import { decodeInstagramMojibake, parseInstagramExportFiles } from '../src/core/data-import';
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

describe('Insta Unfollow — Core Engine', () => {
  it('parses dynamic cookies cleanly without leaking neighboring values', () => {
    const cookieHeader = 'mid=abc123; ds_user_id=99887766; csrftoken=tok_xyz%2B1; rur=VCN';
    expect(readCookie('ds_user_id', cookieHeader)).toBe('99887766');
    expect(readCookie('csrftoken', cookieHeader)).toBe('tok_xyz+1');
    expect(readCookie('nonexistent', cookieHeader)).toBeNull();
  });

  it('normalizes Instagram API v1 user records accurately', () => {
    const u = normalizeIgUser({
      pk: '445566',
      username: 'studio_zurich',
      full_name: 'Studio Zürich',
      is_verified: true,
      is_private: false,
      is_favorite: true,
      has_anonymous_profile_picture: false,
      latest_reel_media: 1700000000,
    });
    expect(u.id).toBe('445566');
    expect(u.username).toBe('studio_zurich');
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
      followers: [alice, clara], // bruno unfollowed!
      following: [alice, bruno, daniel],
    };

    const matrix = buildRelationshipMatrix(curr);
    expect(matrix.mutuals.map((u) => u.username)).toEqual(['alice']);
    expect(matrix.nonFollowers.map((u) => u.username)).toEqual(['bruno', 'daniel']);
    expect(matrix.fans.map((u) => u.username)).toEqual(['clara']);
    // Exact reconciliation: following === mutuals + nonFollowers
    expect(matrix.following.length).toBe(matrix.mutuals.length + matrix.nonFollowers.length);

    const diff = computeSnapshotDiff(prev, curr);
    expect(diff.lostFollowers.map((u) => u.username)).toEqual(['bruno']);
    expect(diff.newFollowers).toHaveLength(0);

    const csv = exportUsersAsCsv(matrix.nonFollowers);
    expect(csv.split('\n')).toHaveLength(3);
    expect(csv).toContain('bruno');
  });

  it('decodes Meta UTF-8 mojibake and parses official JSON export formats', () => {
    expect(decodeInstagramMojibake('Jo\u00c3\u00a3o Concei\u00c3\u00a7\u00c3\u00a3o')).toBe(
      'João Conceição',
    );

    const followersJson = JSON.stringify([
      {
        string_list_data: [
          { href: 'https://www.instagram.com/maria_silva', value: 'maria_silva', timestamp: 1 },
        ],
      },
    ]);

    const followingJson = JSON.stringify({
      relationships_following: [
        {
          title: 'maria_silva',
          string_list_data: [{ href: 'https://www.instagram.com/_u/maria_silva', timestamp: 1 }],
        },
        {
          title: 'loja_inativa',
          string_list_data: [{ href: 'https://www.instagram.com/_u/loja_inativa', timestamp: 2 }],
        },
      ],
    });

    const bundle = parseInstagramExportFiles([
      { name: 'followers_1.json', content: followersJson },
      { name: 'following.json', content: followingJson },
    ]);

    expect(bundle.followers.map((u) => u.username)).toEqual(['maria_silva']);
    expect(bundle.following.map((u) => u.username)).toEqual(['maria_silva', 'loja_inativa']);
  });

  it('aborts pagination safely if Instagram returns a repeated cursor and surfaces 429 rate limits', async () => {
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
      fetchAllConnections(mockSession, 'following', { minPageDelayMs: 1, maxPageDelayMs: 2 }),
    ).rejects.toThrow(/Paginação repetida/);

    // Verify 429 raises IgRateLimitError
    fetchMock.mockResolvedValueOnce({
      ok: false,
      status: 429,
      headers: new Headers({ 'content-type': 'application/json' }),
      json: async () => ({ message: 'feedback_required', spam: true }),
    });

    await expect(
      fetchAllConnections(mockSession, 'followers', { minPageDelayMs: 1, maxPageDelayMs: 2 }),
    ).rejects.toBeInstanceOf(IgRateLimitError);

    vi.unstubAllGlobals();
  });

  it('generates bounded human jitter respecting safety floors', () => {
    for (let i = 0; i < 50; i++) {
      const ms = computeHumanJitterMs(5000, 9000);
      expect(ms).toBeGreaterThanOrEqual(5000);
      expect(ms).toBeLessThanOrEqual(9000);
    }
    // Enforces minimum 2500ms floor even if misconfigured
    expect(computeHumanJitterMs(100, 200)).toBeGreaterThanOrEqual(2500);
  });
});
