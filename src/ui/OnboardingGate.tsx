/**
 * Insta Unfollow — Sequential Welcome, Legal Consent & Context Detection Gate
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Enforces the 4-stage startup sequence:
 * 1. Welcome + Terms of Use & Privacy Policy explicit consent
 * 2. Verify user is on www.instagram.com
 * 3. Verify user is signed in on Instagram Web
 * 4. Unlock gradual anti-rate-limit scan & filters
 */

import { useState } from 'preact/hooks';
import type { TranslationSchema } from '../i18n/translations';
import { CheckIcon } from './icons';

interface StepTrackerProps {
  copy: TranslationSchema;
  termsAccepted: boolean;
  isOnInstagram: boolean;
  isLoggedIn: boolean;
  compact?: boolean;
}

export function StepProgressStrip({
  copy,
  termsAccepted,
  isOnInstagram,
  isLoggedIn,
  compact = false,
}: StepTrackerProps) {
  const steps = [
    { label: copy.onboarding.stepTerms, done: termsAccepted, active: !termsAccepted },
    {
      label: copy.onboarding.stepOnIg,
      done: termsAccepted && isOnInstagram,
      active: termsAccepted && !isOnInstagram,
    },
    {
      label: copy.onboarding.stepLoggedIn,
      done: termsAccepted && isOnInstagram && isLoggedIn,
      active: termsAccepted && isOnInstagram && !isLoggedIn,
    },
    {
      label: copy.onboarding.stepReady,
      done: termsAccepted && isOnInstagram && isLoggedIn,
      active: false,
    },
  ];

  return (
    <div
      class="iu-steps-strip"
      style={compact ? { gap: '6px', padding: '8px 12px' } : undefined}
      aria-label="Status de verificação"
    >
      {steps.map((st, idx) => (
        <div
          key={idx}
          class="iu-step-item"
          data-done={st.done ? 'true' : 'false'}
          data-active={st.active ? 'true' : 'false'}
        >
          <span class="iu-step-badge iu-num">{st.done ? <CheckIcon size={11} /> : idx + 1}</span>
          <span class="iu-step-label">{st.label}</span>
        </div>
      ))}
    </div>
  );
}

interface WelcomeLegalGateProps {
  copy: TranslationSchema;
  compact?: boolean;
  onAcceptLegal: () => void;
}

export function WelcomeLegalGate({ copy, compact = false, onAcceptLegal }: WelcomeLegalGateProps) {
  const [docTab, setDocTab] = useState<'terms' | 'privacy'>('terms');
  const [checked, setChecked] = useState(false);

  const points = docTab === 'terms' ? copy.onboarding.termsPoints : copy.onboarding.privacyPoints;

  return (
    <div class="iu-gate-wrap" style={compact ? { padding: '14px 16px' } : undefined}>
      <StepProgressStrip
        copy={copy}
        termsAccepted={false}
        isOnInstagram={false}
        isLoggedIn={false}
        compact={compact}
      />

      <div class="iu-gate-card" style={compact ? { padding: '14px', gap: '10px' } : undefined}>
        <div>
          <h2 style={{ margin: '0 0 6px 0', fontSize: compact ? '16px' : '20px', fontWeight: 600 }}>
            {copy.onboarding.welcomeTitle}
          </h2>
          <p style={{ margin: 0, fontSize: compact ? '12px' : '13px', color: 'var(--muted)' }}>
            {copy.onboarding.welcomeLead}
          </p>
        </div>

        <div class="iu-tabs" style={{ marginTop: '4px' }}>
          <button
            type="button"
            class="iu-tab"
            data-active={docTab === 'terms' ? 'true' : 'false'}
            onClick={() => setDocTab('terms')}
          >
            {copy.onboarding.termsTab}
          </button>
          <button
            type="button"
            class="iu-tab"
            data-active={docTab === 'privacy' ? 'true' : 'false'}
            onClick={() => setDocTab('privacy')}
          >
            {copy.onboarding.privacyTab}
          </button>
        </div>

        <ul class="iu-legal-list" style={compact ? { maxHeight: '145px' } : undefined}>
          {points.map((pt, i) => (
            <li key={i}>{pt}</li>
          ))}
        </ul>

        <label class="iu-agree-row">
          <input
            type="checkbox"
            class="iu-checkbox"
            checked={checked}
            onChange={(e) => setChecked((e.currentTarget as HTMLInputElement).checked)}
          />
          <span>{copy.onboarding.agreeLabel}</span>
        </label>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '4px' }}>
          <button
            type="button"
            class="iu-btn iu-btn-primary"
            style={compact ? { width: '100%' } : undefined}
            disabled={!checked}
            onClick={onAcceptLegal}
          >
            {copy.onboarding.continueBtn}
          </button>
        </div>
      </div>
    </div>
  );
}

interface ContextDetectionGateProps {
  copy: TranslationSchema;
  isOnInstagram: boolean;
  compact?: boolean;
  onOpenInstagram?: () => void;
  onRecheckLogin?: () => void;
}

export function ContextDetectionGate({
  copy,
  isOnInstagram,
  compact = false,
  onOpenInstagram,
  onRecheckLogin,
}: ContextDetectionGateProps) {
  return (
    <div class="iu-gate-wrap" style={compact ? { padding: '14px 16px' } : undefined}>
      <StepProgressStrip
        copy={copy}
        termsAccepted={true}
        isOnInstagram={isOnInstagram}
        isLoggedIn={false}
        compact={compact}
      />

      <div class="iu-gate-card" style={compact ? { padding: '16px' } : undefined}>
        {!isOnInstagram ? (
          <>
            <h2 style={{ margin: 0, fontSize: compact ? '16px' : '19px', fontWeight: 600 }}>
              {copy.onboarding.notOnIgTitle}
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>
              {copy.onboarding.notOnIgBody}
            </p>
            {onOpenInstagram && (
              <div>
                <button
                  type="button"
                  class="iu-btn iu-btn-primary"
                  style={compact ? { width: '100%' } : undefined}
                  onClick={onOpenInstagram}
                >
                  {copy.onboarding.openIgBtn}
                </button>
              </div>
            )}
          </>
        ) : (
          <>
            <h2 style={{ margin: 0, fontSize: compact ? '16px' : '19px', fontWeight: 600 }}>
              {copy.onboarding.notLoggedTitle}
            </h2>
            <p style={{ margin: 0, fontSize: '13px', color: 'var(--muted)' }}>
              {copy.onboarding.notLoggedBody}
            </p>
            {onRecheckLogin && (
              <div>
                <button
                  type="button"
                  class="iu-btn iu-btn-primary"
                  style={compact ? { width: '100%' } : undefined}
                  onClick={onRecheckLogin}
                >
                  {copy.onboarding.recheckLoginBtn}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
