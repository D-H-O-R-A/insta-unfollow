/**
 * Insta Unfollow — Swiss Relationship Ledger Design System (Shadow DOM & Popup CSS)
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Strictly follows `true-black-flat` (dark) and `achromatic-ledger` (light):
 * - Elevation by lightness step alone (#000 ground, #111 surface, #242424 control)
 * - <= 3% color budget (color strictly reserved for relationship & status signals)
 * - Inverted solid pill for primary control; zero gradients, zero neon glows
 * - Instrument Sans with `tabular-nums` on every figure, ratio, and countdown (zero monospace tell)
 */

import { getAssetUrl } from '../../core/ext-api';

export function buildFontFacesCss(): string {
  const f = (name: string) => getAssetUrl(`fonts/${name}`);
  return `
@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('${f('instrument-sans-latin-400.woff2')}') format('woff2');
}
@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('${f('instrument-sans-latin-ext-400.woff2')}') format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1EFF;
}
@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('${f('instrument-sans-latin-500.woff2')}') format('woff2');
}
@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 500;
  font-display: swap;
  src: url('${f('instrument-sans-latin-ext-500.woff2')}') format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1EFF;
}
@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url('${f('instrument-sans-latin-600.woff2')}') format('woff2');
}
@font-face {
  font-family: 'Instrument Sans';
  font-style: normal;
  font-weight: 600;
  font-display: swap;
  src: url('${f('instrument-sans-latin-ext-600.woff2')}') format('woff2');
  unicode-range: U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+1E00-1EFF;
}
`;
}

export const STUDIO_STYLES = `
:host, .iu-theme-root {
  --font-sans: 'Instrument Sans', 'PingFang SC', 'Microsoft YaHei', 'Noto Sans CJK SC', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;

  /* Dark default: true-black-flat */
  --ground: #000000;
  --surface: #111111;
  --raised: #222222;
  --raised-hover: #2d2d2d;
  --rule: #1a1a1a;
  --field-border: #2e2e2e;
  --text: #f5f5f5;
  --muted: #b4b4b4;
  --faint: #949494;

  --primary-bg: #ffffff;
  --primary-ink: #000000;
  --primary-hover: #e2e2e2;

  /* Strictly <= 3% data signal colors */
  --danger: #ed4956;
  --danger-bg: #2b1418;
  --danger-ink: #ff6b78;
  --safe: #34c759;
  --safe-bg: #132819;
  --safe-ink: #5ce07d;
  --warn: #e5a93b;
  --warn-bg: #2b2312;
  --warn-ink: #f0bc59;

  --seg-mutual: #e6e6e6;
  --seg-nonfollower: #ed4956;
  --seg-protected: #34c759;
  --seg-track: #242424;

  --backdrop: rgba(0, 0, 0, 0.8);
  --radius-panel: 20px;
  --radius-inner: 10px;
  --radius-pill: 999px;

  color: var(--text);
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.45;
  -webkit-font-smoothing: antialiased;
  box-sizing: border-box;
}

.iu-theme-root[data-theme="light"] {
  /* Light mode: achromatic-ledger */
  --ground: #ffffff;
  --surface: #f5f5f5;
  --raised: #eaeaea;
  --raised-hover: #dfdfdf;
  --rule: #e6e6e6;
  --field-border: #d6d6d6;
  --text: #0f0f0f;
  --muted: #555555;
  --faint: #737373;

  --primary-bg: #0f0f0f;
  --primary-ink: #ffffff;
  --primary-hover: #2a2a2a;

  --danger: #d93846;
  --danger-bg: #fdecef;
  --danger-ink: #b82330;
  --safe: #1e8e3e;
  --safe-bg: #e8f5ec;
  --safe-ink: #166c2e;
  --warn: #b07409;
  --warn-bg: #fef5e3;
  --warn-ink: #8f5c04;

  --seg-mutual: #222222;
  --seg-nonfollower: #d93846;
  --seg-protected: #1e8e3e;
  --seg-track: #e4e4e4;

  --backdrop: rgba(15, 15, 15, 0.56);
}

.iu-theme-root *, .iu-theme-root *::before, .iu-theme-root *::after {
  box-sizing: border-box;
}

.iu-num, .iu-mono {
  font-variant-numeric: tabular-nums;
}

/* Backdrop & Full Studio Shell (Tonal separation, no outer border/shadow) */
.iu-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2147483640;
  background: var(--backdrop);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.iu-shell {
  width: 100%;
  max-width: 1120px;
  height: min(88dvh, 840px);
  background: var(--ground);
  border-radius: var(--radius-panel);
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

/* Top Bar (48px Swiss Grid) */
.iu-topbar {
  height: 50px;
  min-height: 50px;
  padding: 0 22px;
  background: var(--surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.iu-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.iu-brand-title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text);
  white-space: nowrap;
}

.iu-session-badge {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 4px 10px;
  border-radius: var(--radius-pill);
  background: var(--raised);
  font-size: 12px;
  color: var(--muted);
}

.iu-session-avatar {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--ground);
}

.iu-topbar-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* Buttons (Flat tonal or inverted primary pill, zero border) */
.iu-btn {
  height: 36px;
  padding: 0 16px;
  border-radius: var(--radius-pill);
  border: none;
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  white-space: nowrap;
  background: var(--raised);
  color: var(--text);
  text-decoration: none;
  transition: background-color 120ms ease, opacity 120ms ease;
}

.iu-btn:hover:not(:disabled) {
  background: var(--raised-hover);
}

.iu-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

.iu-btn:focus-visible {
  outline: 2px solid var(--text);
  outline-offset: 2px;
}

.iu-btn-primary {
  background: var(--primary-bg);
  color: var(--primary-ink);
}

.iu-btn-primary:hover:not(:disabled) {
  background: var(--primary-hover);
}

.iu-btn-danger {
  background: var(--danger);
  color: #ffffff;
}

.iu-btn-danger:hover:not(:disabled) {
  opacity: 0.9;
  background: var(--danger);
}

.iu-btn-ghost {
  background: transparent;
  color: var(--muted);
  height: 32px;
  padding: 0 10px;
}

.iu-btn-ghost:hover:not(:disabled) {
  background: var(--raised);
  color: var(--text);
}

.iu-btn-sm {
  height: 28px;
  padding: 0 11px;
  font-size: 12px;
}

/* Main Body */
.iu-body {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  padding: 18px 22px 0 22px;
  gap: 14px;
  overflow: hidden;
}

/* Header Action Row */
.iu-hero-row {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.iu-hero-meta h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text);
}

.iu-hero-sub {
  margin: 3px 0 0 0;
  font-size: 13px;
  color: var(--muted);
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.iu-diff-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border-radius: var(--radius-pill);
  background: var(--danger-bg);
  color: var(--danger-ink);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  border: none;
}

/* Unified KPI & Proportion Ledger */
.iu-ledger-card {
  background: var(--surface);
  border-radius: 16px;
  padding: 15px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.iu-kpi-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

.iu-kpi-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.iu-kpi-label {
  font-size: 12px;
  color: var(--muted);
}

.iu-kpi-val {
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text);
  font-variant-numeric: tabular-nums;
}

.iu-kpi-val-danger {
  color: var(--danger);
}

.iu-prop-wrap {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.iu-prop-track {
  height: 8px;
  width: 100%;
  background: var(--seg-track);
  border-radius: var(--radius-pill);
  overflow: hidden;
  display: flex;
  gap: 2px;
}

.iu-prop-seg {
  height: 100%;
  border: none;
  padding: 0;
  cursor: pointer;
  transition: opacity 120ms ease;
}

.iu-prop-seg:hover {
  opacity: 0.82;
}

.iu-prop-legend {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
  font-size: 12px;
  color: var(--muted);
}

.iu-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  color: var(--muted);
  padding: 0;
  font-family: var(--font-sans);
  font-size: 12px;
  cursor: pointer;
}

.iu-legend-item:hover {
  color: var(--text);
}

.iu-swatch {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

/* Navigation Tabs (Active marked by label lightness + tonal pill, zero colored bars) */
.iu-tabs-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  overflow-x: auto;
}

.iu-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
}

.iu-tab {
  height: 32px;
  padding: 0 12px;
  border-radius: var(--radius-pill);
  border: none;
  background: transparent;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
}

.iu-tab:hover {
  color: var(--text);
}

.iu-tab[data-active="true"] {
  background: var(--surface);
  color: var(--text);
}

.iu-tab-count {
  font-size: 11px;
  color: var(--faint);
  font-variant-numeric: tabular-nums;
}

.iu-tab[data-active="true"] .iu-tab-count {
  color: var(--muted);
}

/* Filter & Bulk Toolbar */
.iu-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.iu-search-box {
  position: relative;
  flex: 1;
  min-width: 220px;
  max-width: 340px;
}

.iu-search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--faint);
  pointer-events: none;
  display: flex;
}

.iu-input {
  width: 100%;
  height: 34px;
  padding: 0 12px 0 34px;
  border-radius: var(--radius-inner);
  border: 1px solid var(--field-border); /* taste-skill-ignore: real form input */
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 13px;
}

.iu-input:focus {
  outline: none;
  border-color: var(--text);
}

.iu-chip-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}

.iu-chip {
  height: 30px;
  padding: 0 12px;
  border-radius: var(--radius-pill);
  border: none;
  background: var(--surface);
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}

.iu-chip:hover {
  background: var(--raised);
  color: var(--text);
}

.iu-chip[data-on="true"] {
  background: var(--raised);
  color: var(--text);
}

/* Virtualized Data Table */
.iu-list-viewport {
  flex: 1;
  min-height: 180px;
  overflow-y: auto;
  position: relative;
}

.iu-row {
  height: 56px;
  display: grid;
  grid-template-columns: 36px 40px minmax(160px, 1.4fr) minmax(120px, 1fr) auto;
  align-items: center;
  gap: 10px;
  padding: 0 8px;
  border-bottom: 1px solid var(--rule); /* taste-skill-ignore: real data table row rule */
  user-select: none;
}

.iu-row:hover {
  background: var(--surface);
}

.iu-row[data-selected="true"] {
  background: var(--surface);
}

.iu-checkbox {
  width: 16px;
  height: 16px;
  accent-color: var(--text);
  cursor: pointer;
}

.iu-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  background: var(--raised);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

.iu-user-main {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.iu-username-line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.iu-username {
  font-weight: 500;
  color: var(--text);
  text-decoration: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.iu-username:hover {
  text-decoration: underline;
}

.iu-fullname {
  font-size: 12px;
  color: var(--faint);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.iu-tags {
  display: flex;
  align-items: center;
  gap: 5px;
  flex-wrap: wrap;
}

.iu-pill {
  padding: 2px 8px;
  border-radius: var(--radius-pill);
  font-size: 11px;
  font-weight: 500;
  background: var(--raised);
  color: var(--muted);
}

.iu-pill-safe {
  background: var(--safe-bg);
  color: var(--safe-ink);
}

.iu-pill-warn {
  background: var(--warn-bg);
  color: var(--warn-ink);
}

.iu-pill-danger {
  background: var(--danger-bg);
  color: var(--danger-ink);
}

.iu-row-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
}

/* Empty & Notice States */
.iu-empty {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 40px 24px;
  gap: 10px;
}

.iu-empty h2 {
  margin: 0;
  font-size: 17px;
  font-weight: 600;
  color: var(--text);
}

.iu-empty p {
  margin: 0;
  max-width: 460px;
  color: var(--muted);
  font-size: 13px;
}

/* Settings & History Views */
.iu-scroll-pane {
  flex: 1;
  overflow-y: auto;
  padding: 6px 0 20px 0;
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.iu-settings-row {
  display: grid;
  grid-template-columns: minmax(220px, 340px) minmax(0, 1fr);
  gap: 24px;
}

.iu-settings-panel {
  background: var(--surface);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.iu-field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.iu-field label {
  display: block;
  font-size: 12px;
  color: var(--muted);
  margin-bottom: 6px;
}

.iu-field input, .iu-field select {
  width: 100%;
  height: 36px;
  padding: 0 10px;
  border-radius: var(--radius-inner);
  border: 1px solid var(--field-border); /* taste-skill-ignore: real form input */
  background: var(--ground);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 13px;
}

.iu-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

/* Bottom Action / Queue Dock */
.iu-dock {
  background: var(--surface);
  padding: 11px 22px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

/* Footer Attribution */
.iu-footer {
  height: 38px;
  min-height: 38px;
  padding: 0 22px;
  background: var(--surface);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12px;
  color: var(--faint);
}

.iu-footer a {
  color: var(--muted);
  text-decoration: none;
}

.iu-footer a:hover {
  color: var(--text);
  text-decoration: underline;
}

/* Coffee Appreciation Banner (Post-Queue) */
.iu-coffee-banner {
  background: var(--raised);
  border-radius: 12px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}

/* Minimized Floating Pill inside Instagram Web */
.iu-mini-pill {
  position: fixed;
  right: 20px;
  bottom: 20px;
  z-index: 2147483640;
  height: 42px;
  padding: 0 14px;
  border-radius: var(--radius-pill);
  background: var(--surface);
  color: var(--text);
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 13px;
}

.iu-status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--safe);
}

.iu-status-dot[data-state="warn"] {
  background: var(--warn);
}

.iu-status-dot[data-state="danger"] {
  background: var(--danger);
}

/* Coffee Always-Visible Pill */
.iu-btn-coffee {
  height: 32px;
  padding: 0 12px;
  border-radius: var(--radius-pill);
  border: none;
  background: var(--warn-bg);
  color: var(--warn-ink);
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 600;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  cursor: pointer;
}

.iu-btn-coffee:hover {
  opacity: 0.88;
}

/* Compact Filter & Language Selects */
.iu-select-compact {
  height: 30px;
  padding: 0 10px;
  border-radius: var(--radius-pill);
  border: 1px solid var(--field-border); /* taste-skill-ignore: real form select */
  background: var(--surface);
  color: var(--text);
  font-family: var(--font-sans);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
}

.iu-select-compact:focus {
  outline: none;
  border-color: var(--text);
}

/* 4-Stage Onboarding & Context Verification Gate */
.iu-gate-wrap {
  flex: 1;
  overflow-y: auto;
  padding: 24px 22px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 780px;
  width: 100%;
  margin: 0 auto;
}

.iu-steps-strip {
  background: var(--surface);
  border-radius: 14px;
  padding: 10px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.iu-step-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 12px;
  color: var(--faint);
}

.iu-step-item[data-active="true"] {
  color: var(--text);
  font-weight: 600;
}

.iu-step-item[data-done="true"] {
  color: var(--safe-ink);
}

.iu-step-badge {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: var(--raised);
  color: var(--muted);
  font-size: 11px;
  font-weight: 600;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.iu-step-item[data-active="true"] .iu-step-badge {
  background: var(--primary-bg);
  color: var(--primary-ink);
}

.iu-step-item[data-done="true"] .iu-step-badge {
  background: var(--safe-bg);
  color: var(--safe-ink);
}

.iu-gate-card {
  background: var(--surface);
  border-radius: 16px;
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.iu-legal-list {
  margin: 0;
  padding: 12px 16px 12px 30px;
  background: var(--ground);
  border-radius: 12px;
  max-height: 220px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 13px;
  color: var(--muted);
}

.iu-agree-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 13px;
  color: var(--text);
  cursor: pointer;
  user-select: none;
}

/* Interactive Walkthrough & Info Reference Guide */
.iu-tour-demo-box {
  background: var(--ground);
  border-radius: 12px;
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.iu-tour-dots {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.iu-tour-dot {
  width: 22px;
  height: 5px;
  border-radius: var(--radius-pill);
  background: var(--raised);
  border: none;
  padding: 0;
  cursor: pointer;
}

.iu-tour-dot[data-active="true"] {
  background: var(--text);
  width: 34px;
}

.iu-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}

.iu-info-card {
  background: var(--surface);
  border-radius: 16px;
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.iu-info-card h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
}

.iu-info-card p {
  margin: 0;
  font-size: 13px;
  color: var(--muted);
  line-height: 1.5;
}

.iu-info-example {
  margin-top: 4px;
  padding: 9px 12px;
  border-radius: 10px;
  background: var(--ground);
  font-size: 12px;
  color: var(--faint);
}

/* Responsive Mobile Support (Firefox Android / Safari iOS / Narrow Windows) */
@media (max-width: 760px) {
  .iu-backdrop {
    padding: 0;
  }
  .iu-shell {
    height: 100dvh;
    max-height: 100dvh;
    border-radius: 0;
  }
  .iu-kpi-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 10px;
  }
  .iu-row {
    grid-template-columns: 30px 34px minmax(0, 1fr) auto;
  }
  .iu-tags {
    display: none;
  }
  .iu-settings-row {
    grid-template-columns: 1fr;
    gap: 10px;
  }
  .iu-field-grid, .iu-info-grid {
    grid-template-columns: 1fr;
  }
}
`;
