/**
 * Insta Unfollow — Signature Relationship Proportion Ledger
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Reconciles Following = Mutuals + Non-Followers (with Protected overlay count)
 * and lets the user click any segment to filter the active view.
 */

import type { RelationshipCategory } from '../core/types';
import type { TranslationSchema } from '../i18n/translations';

interface ProportionBarProps {
  copy: TranslationSchema;
  followingCount: number;
  followersCount: number;
  mutualsCount: number;
  nonFollowersCount: number;
  whitelistedCount: number;
  actions24h: number;
  dailySoftLimit: number;
  onSelectCategory: (cat: RelationshipCategory) => void;
}

export function ProportionBar(props: ProportionBarProps) {
  const {
    copy,
    followingCount,
    followersCount,
    mutualsCount,
    nonFollowersCount,
    whitelistedCount,
    actions24h,
    dailySoftLimit,
    onSelectCategory,
  } = props;

  const totalBase = Math.max(1, mutualsCount + nonFollowersCount);
  const mutualPct = Math.round((mutualsCount / totalBase) * 1000) / 10;
  const nonFollowerPct = Math.max(0, Math.round((100 - mutualPct) * 10) / 10);

  return (
    <section class="iu-ledger-card" aria-label="Resumo da rede">
      <div class="iu-kpi-grid">
        <div class="iu-kpi-cell">
          <span class="iu-kpi-label">{copy.metrics.following}</span>
          <span class="iu-kpi-val">{followingCount.toLocaleString()}</span>
        </div>
        <div class="iu-kpi-cell">
          <span class="iu-kpi-label">{copy.metrics.followers}</span>
          <span class="iu-kpi-val">{followersCount.toLocaleString()}</span>
        </div>
        <div class="iu-kpi-cell">
          <span class="iu-kpi-label">{copy.metrics.nonFollowers}</span>
          <span class="iu-kpi-val iu-kpi-val-danger">{nonFollowersCount.toLocaleString()}</span>
        </div>
        <div class="iu-kpi-cell">
          <span class="iu-kpi-label">{copy.metrics.whitelisted}</span>
          <span class="iu-kpi-val">{whitelistedCount.toLocaleString()}</span>
        </div>
        <div class="iu-kpi-cell">
          <span class="iu-kpi-label">{copy.metrics.actions24h}</span>
          <span class="iu-kpi-val">
            {actions24h}
            <span style={{ fontSize: '13px', fontWeight: 400, color: 'var(--faint)' }}>
              /{dailySoftLimit}
            </span>
          </span>
        </div>
      </div>

      {followingCount > 0 && (
        <div class="iu-prop-wrap">
          <div class="iu-prop-track">
            {mutualsCount > 0 && (
              <button
                type="button"
                class="iu-prop-seg"
                style={{ width: `${mutualPct}%`, background: 'var(--seg-mutual)' }}
                title={`${copy.metrics.mutuals}: ${mutualsCount} (${mutualPct}%)`}
                onClick={() => onSelectCategory('mutuals')}
              />
            )}
            {nonFollowersCount > 0 && (
              <button
                type="button"
                class="iu-prop-seg"
                style={{ width: `${nonFollowerPct}%`, background: 'var(--seg-nonfollower)' }}
                title={`${copy.metrics.nonFollowers}: ${nonFollowersCount} (${nonFollowerPct}%)`}
                onClick={() => onSelectCategory('non_followers')}
              />
            )}
          </div>

          <div class="iu-prop-legend">
            <button
              type="button"
              class="iu-legend-item"
              onClick={() => onSelectCategory('mutuals')}
            >
              <span class="iu-swatch" style={{ background: 'var(--seg-mutual)' }} />
              <span class="iu-num">
                {copy.metrics.mutuals}: {mutualsCount.toLocaleString()} ({mutualPct}%)
              </span>
            </button>

            <button
              type="button"
              class="iu-legend-item"
              onClick={() => onSelectCategory('non_followers')}
            >
              <span class="iu-swatch" style={{ background: 'var(--seg-nonfollower)' }} />
              <span class="iu-num">
                {copy.metrics.nonFollowers}: {nonFollowersCount.toLocaleString()} ({nonFollowerPct}%)
              </span>
            </button>

            <button
              type="button"
              class="iu-legend-item"
              onClick={() => onSelectCategory('whitelisted')}
            >
              <span class="iu-swatch" style={{ background: 'var(--seg-protected)' }} />
              <span class="iu-num">
                {copy.metrics.whitelisted}: {whitelistedCount.toLocaleString()}
              </span>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
