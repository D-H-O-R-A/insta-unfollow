/**
 * Insta Unfollow — API Metadata Filtering, Unicode Search & Sorting Engine
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Leverages every relationship & profile field returned by Instagram's `/api/v1/friendships/`
 * endpoints (`is_verified`, `is_private`, `is_favorite`, `has_anonymous_profile_picture`,
 * `latest_reel_media`, `full_name`, `username`, `pk`, and native pagination order).
 */

import type {
  AvatarFilter,
  IgUser,
  PrivacyFilter,
  SortMode,
  StoryFilter,
  VerifiedFilter,
} from './types';

const SMALL_CAPS_MAP: Record<string, string> = {
  ᴀ: 'a',
  ʙ: 'b',
  ᴄ: 'c',
  ᴅ: 'd',
  ᴇ: 'e',
  ꜰ: 'f',
  ɢ: 'g',
  ʜ: 'h',
  ɪ: 'i',
  ᴊ: 'j',
  ᴋ: 'k',
  ʟ: 'l',
  ᴍ: 'm',
  ɴ: 'n',
  ᴏ: 'o',
  ᴘ: 'p',
  ǫ: 'q',
  ʀ: 'r',
  ꜱ: 's',
  ᴛ: 't',
  ᴜ: 'u',
  ᴠ: 'v',
  ᴡ: 'w',
  ʏ: 'y',
  ᴢ: 'z',
};

/**
 * Normalizes stylized Instagram display names (Unicode NFKD, accents, and small-caps like "Mᴀᴛʜᴇᴜs")
 * so plain queries ("matheus", "joao") match reliably.
 */
export function normalizeSearchText(text: string): string {
  if (!text) return '';
  let out = '';
  for (const ch of text) {
    out += SMALL_CAPS_MAP[ch] ?? ch;
  }
  return out
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

export interface UserFilterCriteria {
  query: string;
  verifiedFilter: VerifiedFilter;
  privacyFilter: PrivacyFilter;
  avatarFilter: AvatarFilter;
  storyFilter: StoryFilter;
  hideFavorites: boolean;
  onlyNoFullName: boolean;
  sortMode: SortMode;
  excludeProtectedSet?: Set<string>;
}

export function filterAndSortUsers(users: IgUser[], criteria: UserFilterCriteria): IgUser[] {
  const normalizedQuery = normalizeSearchText(criteria.query.trim().replace(/^@/, ''));

  const filtered = users.filter((u) => {
    if (
      criteria.excludeProtectedSet &&
      (criteria.excludeProtectedSet.has(u.id) ||
        criteria.excludeProtectedSet.has(u.username.toLowerCase()))
    ) {
      return false;
    }

    if (criteria.verifiedFilter === 'hide_verified' && u.isVerified) return false;
    if (criteria.verifiedFilter === 'only_verified' && !u.isVerified) return false;

    if (criteria.privacyFilter === 'public_only' && u.isPrivate) return false;
    if (criteria.privacyFilter === 'private_only' && !u.isPrivate) return false;

    if (criteria.avatarFilter === 'no_avatar' && !u.hasAnonymousProfilePicture) return false;
    if (criteria.avatarFilter === 'with_avatar' && u.hasAnonymousProfilePicture) return false;

    if (criteria.storyFilter === 'active_story' && !(u.latestReelMedia > 0)) return false;
    if (criteria.storyFilter === 'no_story' && u.latestReelMedia > 0) return false;

    if (criteria.hideFavorites && u.isFavorite) return false;
    if (criteria.onlyNoFullName && u.fullName.trim().length > 0) return false;

    if (normalizedQuery) {
      const uname = normalizeSearchText(u.username);
      const fname = normalizeSearchText(u.fullName);
      const uid = u.id.toLowerCase();
      return (
        uname.includes(normalizedQuery) ||
        fname.includes(normalizedQuery) ||
        uid.includes(normalizedQuery)
      );
    }

    return true;
  });

  const sorted = [...filtered];
  switch (criteria.sortMode) {
    case 'ig_oldest':
      sorted.reverse();
      break;
    case 'username_asc':
      sorted.sort((a, b) => a.username.localeCompare(b.username));
      break;
    case 'username_desc':
      sorted.sort((a, b) => b.username.localeCompare(a.username));
      break;
    case 'name_asc':
      sorted.sort((a, b) =>
        (a.fullName || a.username).localeCompare(b.fullName || b.username),
      );
      break;
    case 'ig_recent':
    default:
      break;
  }

  return sorted;
}
