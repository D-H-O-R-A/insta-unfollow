/**
 * Insta Unfollow — First-Time Interactive Step-by-Step Walkthrough & Info Section
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Shown automatically once after accepting Terms & signing into Instagram (with a prominent
 * Skip button), and accessible anytime via the "Info / Guia" tab or top bar button.
 */

import { useState } from 'preact/hooks';
import type { GuideTranslation } from '../i18n/guide-copy';
import type { TranslationSchema } from '../i18n/translations';
import { CheckIcon, InfoCircleIcon, ShieldIcon } from './icons';

interface FirstTimeWalkthroughProps {
  copy: TranslationSchema;
  guide: GuideTranslation;
  onFinishOrSkip: () => void;
}

export function FirstTimeWalkthrough({
  copy,
  guide,
  onFinishOrSkip,
}: FirstTimeWalkthroughProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [demoProtected, setDemoProtected] = useState(false);
  const [demoChecked, setDemoChecked] = useState(true);
  const [demoUnfollowTested, setDemoUnfollowTested] = useState(false);

  const totalSteps = 5;
  const stepKeys = ['scan', 'filters', 'protect', 'unfollow', 'safety'] as const;
  const currentKey = stepKeys[stepIdx];
  const currentStep = guide.steps[currentKey];

  return (
    <div class="iu-gate-wrap">
      {/* Top Progress & Prominent Skip Button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span class="iu-pill iu-pill-safe iu-num">
            {guide.stepCounter(stepIdx + 1, totalSteps)}
          </span>
          <div class="iu-tour-dots" role="tablist">
            {stepKeys.map((k, idx) => (
              <button
                key={k}
                type="button"
                class="iu-tour-dot"
                data-active={idx === stepIdx ? 'true' : 'false'}
                aria-label={guide.stepCounter(idx + 1, totalSteps)}
                onClick={() => setStepIdx(idx)}
              />
            ))}
          </div>
        </div>

        <button
          type="button"
          class="iu-btn iu-btn-sm iu-btn-ghost"
          onClick={onFinishOrSkip}
        >
          {guide.skipBtn}
        </button>
      </div>

      {/* Main Step Card */}
      <div class="iu-gate-card">
        <div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: '20px', fontWeight: 600 }}>
            {currentStep.title}
          </h2>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>
            {currentStep.desc}
          </p>
        </div>

        {/* Interactive Hands-On Demo on Step 3: PROTECT (WHITELIST) */}
        {currentKey === 'protect' && (
          <div class="iu-tour-demo-box">
            <span style={{ fontSize: '12px', color: 'var(--faint)' }}>
              {guide.interactiveHint}
            </span>

            <div
              class="iu-row"
              style={{
                background: 'var(--surface)',
                borderRadius: '10px',
                borderBottom: 'none',
                padding: '0 12px',
              }}
            >
              <input type="checkbox" class="iu-checkbox" disabled checked={false} />
              <div class="iu-avatar">A</div>
              <div class="iu-user-main">
                <span class="iu-username">@{guide.steps.protect.exampleUser}</span>
                <span class="iu-fullname">{guide.steps.protect.exampleBio}</span>
              </div>
              <div class="iu-tags">
                {demoProtected && (
                  <span class="iu-pill iu-pill-safe">{copy.badges.protected}</span>
                )}
              </div>
              <div class="iu-row-actions">
                <button
                  type="button"
                  class="iu-btn iu-btn-sm"
                  style={
                    demoProtected
                      ? { background: 'var(--safe-bg)', color: 'var(--safe-ink)' }
                      : undefined
                  }
                  onClick={() => setDemoProtected((v) => !v)}
                >
                  <ShieldIcon filled={demoProtected} />
                  <span>
                    {demoProtected ? copy.rowActions.unprotect : copy.rowActions.protect}
                  </span>
                </button>
              </div>
            </div>

            <div
              style={{
                fontSize: '12px',
                color: demoProtected ? 'var(--safe-ink)' : 'var(--muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}
            >
              {demoProtected && <CheckIcon size={13} />}
              <span>
                {demoProtected
                  ? guide.steps.protect.protectedFeedback
                  : guide.steps.protect.unprotectedFeedback}
              </span>
            </div>
          </div>
        )}

        {/* Interactive Hands-On Demo on Step 4: UNFOLLOW & SAFE QUEUE */}
        {currentKey === 'unfollow' && (
          <div class="iu-tour-demo-box">
            <span style={{ fontSize: '12px', color: 'var(--faint)' }}>
              {guide.interactiveHint}
            </span>

            <div
              class="iu-row"
              style={{
                background: 'var(--surface)',
                borderRadius: '10px',
                borderBottom: 'none',
                padding: '0 12px',
              }}
            >
              <input
                type="checkbox"
                class="iu-checkbox"
                checked={demoChecked}
                onChange={(e) => {
                  setDemoChecked((e.currentTarget as HTMLInputElement).checked);
                  setDemoUnfollowTested(false);
                }}
              />
              <div class="iu-avatar">L</div>
              <div class="iu-user-main">
                <span class="iu-username">@{guide.steps.unfollow.exampleUser}</span>
                <span class="iu-fullname">{guide.steps.unfollow.exampleBio}</span>
              </div>
              <div class="iu-tags">
                <span class="iu-pill iu-pill-warn">{copy.badges.noAvatar}</span>
              </div>
              <div class="iu-row-actions">
                <button
                  type="button"
                  class="iu-btn iu-btn-sm iu-btn-primary"
                  disabled={!demoChecked}
                  onClick={() => setDemoUnfollowTested(true)}
                >
                  {guide.steps.unfollow.simButtonLabel}
                </button>
              </div>
            </div>

            {demoUnfollowTested && (
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--safe-ink)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <CheckIcon size={13} />
                <span>{guide.steps.unfollow.simConfirmedText}</span>
              </div>
            )}
          </div>
        )}

        {/* Detailed Step Bullet Points */}
        <ul class="iu-legal-list" style={{ maxHeight: 'none' }}>
          {currentStep.bullets.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>

        {/* Footer Controls: Skip on Left, Back + Next/Finish on Right */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            marginTop: '4px',
            flexWrap: 'wrap',
          }}
        >
          <button type="button" class="iu-btn iu-btn-ghost" onClick={onFinishOrSkip}>
            {guide.skipBtn}
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {stepIdx > 0 && (
              <button
                type="button"
                class="iu-btn"
                onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
              >
                {guide.prevBtn}
              </button>
            )}

            {stepIdx < totalSteps - 1 ? (
              <button
                type="button"
                class="iu-btn iu-btn-primary"
                onClick={() => setStepIdx((i) => i + 1)}
              >
                {guide.nextBtn}
              </button>
            ) : (
              <button type="button" class="iu-btn iu-btn-primary" onClick={onFinishOrSkip}>
                {guide.finishBtn}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface InfoReferenceViewProps {
  guide: GuideTranslation;
  onReplayWalkthrough: () => void;
}

export function InfoReferenceView({ guide, onReplayWalkthrough }: InfoReferenceViewProps) {
  return (
    <div class="iu-scroll-pane">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h2 style={{ margin: '0 0 4px 0', fontSize: '17px', fontWeight: 600 }}>
            {guide.infoPage.heading}
          </h2>
          <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>
            {guide.infoPage.subheading}
          </p>
        </div>

        <button type="button" class="iu-btn iu-btn-primary" onClick={onReplayWalkthrough}>
          <InfoCircleIcon size={15} />
          <span>{guide.infoPage.replayTourBtn}</span>
        </button>
      </div>

      <div class="iu-info-grid">
        {guide.infoPage.cards.map((card, idx) => (
          <article key={idx} class="iu-info-card">
            <h3>{card.title}</h3>
            <p>{card.body}</p>
            {card.example && <div class="iu-info-example">{card.example}</div>}
          </article>
        ))}
      </div>
    </div>
  );
}
