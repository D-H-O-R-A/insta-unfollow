/**
 * Insta Unfollow — Relationship Matrix, Temporal Diffs & Exporters
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

import type { AccountSnapshot, IgUser, SnapshotDiff } from './types';

export interface RelationshipMatrix {
  followers: IgUser[];
  following: IgUser[];
  nonFollowers: IgUser[];
  fans: IgUser[];
  mutuals: IgUser[];
  pendingRequests: IgUser[];
}

function keyOf(user: IgUser): string {
  return user.id || user.username.toLowerCase();
}

export function buildRelationshipMatrix(snapshot: AccountSnapshot): RelationshipMatrix {
  const followerSet = new Set(snapshot.followers.map(keyOf));
  const followingSet = new Set(snapshot.following.map(keyOf));

  const nonFollowers: IgUser[] = [];
  const mutuals: IgUser[] = [];
  for (const u of snapshot.following) {
    if (followerSet.has(keyOf(u))) {
      mutuals.push(u);
    } else {
      nonFollowers.push(u);
    }
  }

  const fans: IgUser[] = [];
  for (const u of snapshot.followers) {
    if (!followingSet.has(keyOf(u))) {
      fans.push(u);
    }
  }

  return {
    followers: snapshot.followers,
    following: snapshot.following,
    nonFollowers,
    fans,
    mutuals,
    pendingRequests: snapshot.pendingRequests ?? [],
  };
}

export function computeSnapshotDiff(
  previous: AccountSnapshot,
  current: AccountSnapshot,
): SnapshotDiff {
  const prevFollowers = new Map(previous.followers.map((u) => [keyOf(u), u]));
  const currFollowers = new Map(current.followers.map((u) => [keyOf(u), u]));

  const prevFollowing = new Map(previous.following.map((u) => [keyOf(u), u]));
  const currFollowing = new Map(current.following.map((u) => [keyOf(u), u]));

  const lostFollowers: IgUser[] = [];
  for (const [k, u] of prevFollowers) {
    if (!currFollowers.has(k)) {
      lostFollowers.push(u);
    }
  }

  const newFollowers: IgUser[] = [];
  for (const [k, u] of currFollowers) {
    if (!prevFollowers.has(k)) {
      newFollowers.push(u);
    }
  }

  const unfollowedByMe: IgUser[] = [];
  for (const [k, u] of prevFollowing) {
    if (!currFollowing.has(k)) {
      unfollowedByMe.push(u);
    }
  }

  const newlyFollowedByMe: IgUser[] = [];
  for (const [k, u] of currFollowing) {
    if (!prevFollowing.has(k)) {
      newlyFollowedByMe.push(u);
    }
  }

  return {
    previousCreatedAt: previous.createdAt,
    currentCreatedAt: current.createdAt,
    lostFollowers,
    newFollowers,
    unfollowedByMe,
    newlyFollowedByMe,
  };
}

export function exportUsersAsTxt(users: IgUser[]): string {
  return users.map((u) => `@${u.username}`).join('\n');
}

function escapeCsvCell(val: string | number | boolean): string {
  const s = String(val ?? '');
  if (/[",\n\r]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function exportUsersAsCsv(users: IgUser[]): string {
  const header = [
    'id',
    'username',
    'full_name',
    'profile_url',
    'is_verified',
    'is_private',
    'is_favorite',
    'no_avatar',
  ].join(',');

  const rows = users.map((u) =>
    [
      escapeCsvCell(u.id),
      escapeCsvCell(u.username),
      escapeCsvCell(u.fullName),
      escapeCsvCell(`https://www.instagram.com/${u.username}/`),
      escapeCsvCell(u.isVerified),
      escapeCsvCell(u.isPrivate),
      escapeCsvCell(u.isFavorite),
      escapeCsvCell(u.hasAnonymousProfilePicture),
    ].join(','),
  );

  return [header, ...rows].join('\n');
}

export function exportUsersAsJson(users: IgUser[]): string {
  return JSON.stringify(
    {
      exportedBy: 'Insta Unfollow (https://diegooris.ch)',
      exportedAt: new Date().toISOString(),
      count: users.length,
      users,
    },
    null,
    2,
  );
}
