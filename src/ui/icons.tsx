/**
 * Insta Unfollow — Minimalist 1.75px Stroke Vector Icons
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */

export function BrandMarkIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 128 128" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="120" height="120" rx="28" fill="#0A0A0A" stroke="#262626" stroke-width="3" />
      <path
        d="M 95.7 54.6 A 21.5 21.5 0 0 1 58.9 76.8"
        stroke="#8E8E8E"
        stroke-width="10.5"
        stroke-linecap="butt"
      />
      <circle cx="47.5" cy="66" r="32.2" fill="#0A0A0A" />
      <circle cx="47.5" cy="66" r="21.5" stroke="#F5F5F5" stroke-width="10.5" />
      <circle cx="85.6" cy="43.1" r="7.5" fill="#ED4956" />
    </svg>
  );
}

export function SearchIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
      <circle cx="11" cy="11" r="7" />
      <line x1="20" y1="20" x2="16.2" y2="16.2" />
    </svg>
  );
}

export function ShieldIcon({ size = 14, filled = false }: { size?: number; filled?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linejoin="round"
    >
      <path d="M12 3L4.5 6.5V11.8C4.5 16.6 7.7 20.8 12 22C16.3 20.8 19.5 16.6 19.5 11.8V6.5L12 3Z" />
    </svg>
  );
}

export function VerifiedBadgeIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Verified">
      <circle cx="12" cy="12" r="10" fill="#0095F6" />
      <path d="M8 12.3L10.7 15L16.3 9.4" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
    </svg>
  );
}

export function ExternalIcon({ size = 13 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M14 4H20V10" />
      <path d="M20 4L11 13" />
      <path d="M20 14V19C20 19.6 19.6 20 19 20H5C4.4 20 4 19.6 4 19V5C4 4.4 4.4 4 5 4H10" />
    </svg>
  );
}

export function CoffeeIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M17 8H19.5C21 8 22 9.2 22 10.7C22 12.2 21 13.5 19.5 13.5H17" />
      <path d="M3 8H17V15C17 17.8 14.8 20 12 20H8C5.2 20 3 17.8 3 15V8Z" />
      <line x1="7" y1="3" x2="7" y2="5" />
      <line x1="12" y1="3" x2="12" y2="5" />
    </svg>
  );
}

export function CloseIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
      <line x1="6" y1="6" x2="18" y2="18" />
      <line x1="18" y1="6" x2="6" y2="18" />
    </svg>
  );
}

export function MinimizeIcon({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}

export function CheckIcon({ size = 12 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M5 13L9.5 17.5L19 7" />
    </svg>
  );
}

export function InfoCircleIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <line x1="12" y1="11" x2="12" y2="16" />
      <circle cx="12" cy="7.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}
