/**
 * Insta Unfollow — Core Domain Types
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

export type Locale = 'pt_BR' | 'en' | 'es' | 'zh_CN' | 'ru';
export type ThemeMode = 'auto' | 'dark' | 'light';
export type ScanSpeedMode = 'gradual' | 'standard';

export type SortMode = 'ig_recent' | 'ig_oldest' | 'username_asc' | 'username_desc' | 'name_asc';
export type PrivacyFilter = 'all' | 'public_only' | 'private_only';
export type StoryFilter = 'all' | 'active_story' | 'no_story';
export type AvatarFilter = 'all' | 'no_avatar' | 'with_avatar';
export type VerifiedFilter = 'hide_verified' | 'all' | 'only_verified';

export interface IgSession {
  userId: string;
  csrfToken: string;
  appId: string;
  asbdId: string;
  wwwClaim: string;
  igAjax?: string;
  username?: string;
  fullName?: string;
  profilePicUrl?: string;
  followerCount?: number;
  followingCount?: number;
}

export interface IgUser {
  id: string;
  username: string;
  fullName: string;
  profilePicUrl: string;
  isVerified: boolean;
  isPrivate: boolean;
  isFavorite: boolean;
  hasAnonymousProfilePicture: boolean;
  latestReelMedia: number;
  accountBadgesCount?: number;
  orderIndex?: number;
}

export type RelationshipCategory =
  | 'non_followers'
  | 'followers'
  | 'fans'
  | 'mutuals'
  | 'whitelisted'
  | 'pending_requests'
  | 'lost_followers';

export type QueueActionType = 'unfollow' | 'remove_follower' | 'follow';

export type SafetyPreset = 'conservative' | 'balanced' | 'custom';

export interface QueueConfig {
  preset: SafetyPreset;
  minDelayMs: number;
  maxDelayMs: number;
  batchSize: number;
  batchPauseMinMs: number;
  batchPauseMaxMs: number;
  dailySoftLimit: number;
  dryRun: boolean;
  protectVerified: boolean;
  protectFavorites: boolean;
}

export interface QueueItem {
  user: IgUser;
  action: QueueActionType;
  status: 'pending' | 'processing' | 'done' | 'failed' | 'skipped';
  processedAt?: number;
  error?: string;
}

export type QueueStatus =
  | 'idle'
  | 'running'
  | 'paused'
  | 'cooldown_batch'
  | 'circuit_broken'
  | 'completed';

export interface QueueState {
  accountId: string;
  status: QueueStatus;
  actionType: QueueActionType;
  dryRun: boolean;
  items: QueueItem[];
  currentIndex: number;
  succeeded: number;
  failed: number;
  skipped: number;
  nextRunAt: number | null;
  startedAt: number | null;
  finishedAt: number | null;
  stopReason?: string;
}

export interface AccountSnapshot {
  id: string;
  accountId: string;
  accountUsername?: string;
  createdAt: number;
  source: 'api' | 'json_import';
  followers: IgUser[];
  following: IgUser[];
  pendingRequests?: IgUser[];
}

export interface SnapshotDiff {
  previousCreatedAt: number;
  currentCreatedAt: number;
  lostFollowers: IgUser[];
  newFollowers: IgUser[];
  unfollowedByMe: IgUser[];
  newlyFollowedByMe: IgUser[];
}

export interface AuditLogEntry {
  id: string;
  accountId: string;
  targetUser: IgUser;
  action: QueueActionType;
  dryRun: boolean;
  success: boolean;
  errorMessage?: string;
  timestamp: number;
}

export interface ScanProgress {
  phase: 'idle' | 'followers' | 'following' | 'cooldown' | 'done' | 'error';
  followersLoaded: number;
  followingLoaded: number;
  currentPage: number;
  cooldownSec?: number;
  errorMessage?: string;
}

export interface UserPreferences {
  locale: Locale;
  theme: ThemeMode;
  acceptedLegalAt: number | null;
  completedTutorialAt: number | null;
  scanSpeed: ScanSpeedMode;
  queueConfig: QueueConfig;
  coffeePromptDismissedUntil: number;
}

export interface PopupStatusSummary {
  hasInstagramTab: boolean;
  activeTabId?: number;
  session: Pick<IgSession, 'userId' | 'username' | 'fullName' | 'profilePicUrl'> | null;
  lastSnapshotSummary: {
    createdAt: number;
    followersCount: number;
    followingCount: number;
    nonFollowersCount: number;
    whitelistedCount: number;
  } | null;
  queue: {
    status: QueueStatus;
    actionType: QueueActionType;
    total: number;
    processed: number;
    succeeded: number;
    failed: number;
    nextRunAt: number | null;
    currentUsername?: string;
    stopReason?: string;
  } | null;
  actionsLast24h: number;
}
