/**
 * Insta Unfollow — High-Performance Virtualized Account List
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Renders tens of thousands of Instagram accounts smoothly at 60/120fps,
 * with Shift+Click range selection, one-click Shield protection, and native avatar fallback.
 */

import { useRef, useState } from 'preact/hooks';
import type { IgUser } from '../core/types';
import type { TranslationSchema } from '../i18n/translations';
import { ExternalIcon, ShieldIcon, VerifiedBadgeIcon } from './icons';

const ROW_HEIGHT = 56;
const OVERSCAN = 8;

interface VirtualUserListProps {
  users: IgUser[];
  selectedIds: Set<string>;
  whitelistedIds: Set<string>;
  copy: TranslationSchema;
  onToggleSelect: (userId: string, index: number, shiftKey: boolean) => void;
  onToggleProtect: (user: IgUser) => void;
}

export function VirtualUserList(props: VirtualUserListProps) {
  const { users, selectedIds, whitelistedIds, copy, onToggleSelect, onToggleProtect } = props;
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const [brokenAvatars, setBrokenAvatars] = useState<Set<string>>(() => new Set());

  const viewportHeight = 460;
  const totalHeight = users.length * ROW_HEIGHT;

  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const visibleCount = Math.ceil(viewportHeight / ROW_HEIGHT) + OVERSCAN * 2;
  const endIndex = Math.min(users.length, startIndex + visibleCount);

  const visibleSlice = users.slice(startIndex, endIndex);
  const offsetY = startIndex * ROW_HEIGHT;

  if (users.length === 0) {
    return (
      <div class="iu-empty">
        <p>{copy.filters.searchPlaceholder}</p>
      </div>
    );
  }

  return (
    <div
      ref={viewportRef}
      class="iu-list-viewport"
      onScroll={(e) => setScrollTop((e.currentTarget as HTMLDivElement).scrollTop)}
    >
      <div style={{ height: `${totalHeight}px`, position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            transform: `translateY(${offsetY}px)`,
          }}
        >
          {visibleSlice.map((user, localIdx) => {
            const absIdx = startIndex + localIdx;
            const isSelected = selectedIds.has(user.id);
            const isProtected =
              whitelistedIds.has(user.id) || whitelistedIds.has(user.username.toLowerCase());
            const showFallbackAvatar = !user.profilePicUrl || brokenAvatars.has(user.id);
            const initial = (user.username[0] || '?').toUpperCase();

            return (
              <div
                key={user.id || user.username}
                class="iu-row"
                data-selected={isSelected ? 'true' : 'false'}
                onClick={(e) => {
                  // Allow clicking row anywhere (except links/buttons) to toggle selection
                  const tag = (e.target as HTMLElement).tagName.toLowerCase();
                  if (tag === 'a' || tag === 'button' || tag === 'svg' || tag === 'path') return;
                  onToggleSelect(user.id, absIdx, e.shiftKey);
                }}
              >
                <input
                  type="checkbox"
                  class="iu-checkbox"
                  checked={isSelected}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSelect(user.id, absIdx, (e as MouseEvent).shiftKey);
                  }}
                  aria-label={`Selecionar @${user.username}`}
                />

                {showFallbackAvatar ? (
                  <div class="iu-avatar" aria-hidden="true">
                    {initial}
                  </div>
                ) : (
                  <img
                    src={user.profilePicUrl}
                    alt=""
                    class="iu-avatar"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={() => {
                      setBrokenAvatars((prev) => {
                        const next = new Set(prev);
                        next.add(user.id);
                        return next;
                      });
                    }}
                  />
                )}

                <div class="iu-user-main">
                  <div class="iu-username-line">
                    <a
                      href={`https://www.instagram.com/${encodeURIComponent(user.username)}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      class="iu-username"
                    >
                      @{user.username}
                    </a>
                    {user.isVerified && <VerifiedBadgeIcon />}
                  </div>
                  <span class="iu-fullname">
                    {user.fullName || (user.id.startsWith('uname:') ? '' : `ID ${user.id}`)}
                  </span>
                </div>

                <div class="iu-tags">
                  {isProtected && <span class="iu-pill iu-pill-safe">{copy.badges.protected}</span>}
                  {user.isFavorite && <span class="iu-pill">{copy.badges.favorite}</span>}
                  {user.isPrivate && <span class="iu-pill">{copy.badges.private}</span>}
                  {user.latestReelMedia > 0 && (
                    <span class="iu-pill iu-pill-safe">{copy.badges.activeStory}</span>
                  )}
                  {user.hasAnonymousProfilePicture && (
                    <span class="iu-pill iu-pill-warn">{copy.badges.noAvatar}</span>
                  )}
                </div>

                <div class="iu-row-actions">
                  <button
                    type="button"
                    class="iu-btn iu-btn-sm iu-btn-ghost"
                    style={isProtected ? { color: 'var(--safe)' } : undefined}
                    onClick={() => onToggleProtect(user)}
                    title={isProtected ? copy.rowActions.unprotect : copy.rowActions.protect}
                  >
                    <ShieldIcon filled={isProtected} />
                    <span>{isProtected ? copy.rowActions.unprotect : copy.rowActions.protect}</span>
                  </button>

                  <a
                    href={`https://www.instagram.com/${encodeURIComponent(user.username)}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    class="iu-btn iu-btn-sm iu-btn-ghost"
                    title={copy.rowActions.openProfile}
                    aria-label={copy.rowActions.openProfile}
                  >
                    <ExternalIcon />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
