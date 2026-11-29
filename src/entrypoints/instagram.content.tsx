/**
 * Insta Unfollow — Instagram Web Content Script Entrypoint
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * 1. Injects local @font-face declarations cleanly into document head.
 * 2. Mounts the Studio Workspace inside an isolated Shadow DOM host.
 * 3. Adds a native-feeling navigation trigger directly inside Instagram's sidebar.
 */

import { render } from 'preact';
import { StudioApp } from '../ui/StudioApp';
import { buildFontFacesCss, STUDIO_STYLES } from '../ui/styles/studio-css';

const HOST_ID = 'insta-unfollow-studio-host';
const NAV_BTN_ID = 'insta-unfollow-nav-trigger';

export default defineContentScript({
  matches: ['https://www.instagram.com/*'],
  runAt: 'document_idle',
  main() {
    if (document.getElementById(HOST_ID)) return;

    // 1. Register bundled local WOFF2 fonts on document so Shadow DOM inherits font faces cleanly
    const fontStyle = document.createElement('style');
    fontStyle.id = 'insta-unfollow-local-fonts';
    fontStyle.textContent = buildFontFacesCss();
    (document.head || document.documentElement).appendChild(fontStyle);

    // 2. Create isolated Shadow DOM container for Studio UI
    const host = document.createElement('div');
    host.id = HOST_ID;
    const shadow = host.attachShadow({ mode: 'open' });

    const styleEl = document.createElement('style');
    styleEl.textContent = STUDIO_STYLES;
    shadow.appendChild(styleEl);

    const mountNode = document.createElement('div');
    shadow.appendChild(mountNode);
    document.body.appendChild(host);

    let toggleStudioFn: ((forceOpen?: boolean) => void) | null = null;
    const autoOpenFromUrl = new URLSearchParams(window.location.search).get('iu_studio') === '1';

    if (autoOpenFromUrl) {
      try {
        const cleanUrl = new URL(window.location.href);
        cleanUrl.searchParams.delete('iu_studio');
        window.history.replaceState({}, '', cleanUrl.toString());
      } catch {
        // Non-fatal
      }
    }

    render(
      <StudioApp
        initialOpen={autoOpenFromUrl}
        registerExternalToggle={(fn) => {
          toggleStudioFn = fn;
        }}
      />,
      mountNode,
    );

    // 3. Inject subtle native button into Instagram's navigation rail (resilient against React re-renders)
    function ensureSidebarTrigger() {
      if (document.getElementById(NAV_BTN_ID)) return;

      // Locate Instagram's primary navigation container via semantic anchor (Home link `a[href="/"]`)
      const homeAnchor = document.querySelector('a[href="/"]');
      const navContainer = homeAnchor?.closest('div')?.parentElement?.parentElement;

      const btn = document.createElement('button');
      btn.id = NAV_BTN_ID;
      btn.type = 'button';
      btn.title = 'Insta Unfollow — Gerenciar conexões';
      btn.setAttribute('aria-label', 'Abrir Insta Unfollow');
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleStudioFn?.();
      };

      if (navContainer && navContainer.children.length >= 3) {
        Object.assign(btn.style, {
          display: 'flex',
          alignItems: 'center',
          gap: '16px',
          width: '100%',
          padding: '12px',
          margin: '4px 0',
          border: 'none',
          borderRadius: '8px',
          background: 'transparent',
          color: 'inherit',
          cursor: 'pointer',
          fontFamily: 'inherit',
          fontSize: '16px',
          textAlign: 'left',
        });

        btn.onmouseenter = () => {
          btn.style.background = 'rgba(128, 128, 128, 0.12)';
        };
        btn.onmouseleave = () => {
          btn.style.background = 'transparent';
        };

        // Detect whether Instagram's rail is collapsed to icon-only width
        const railWidth = navContainer.getBoundingClientRect().width;
        const showLabel = railWidth > 130;

        btn.innerHTML = `
          <svg width="24" height="24" viewBox="0 0 128 128" fill="none" style="flex-shrink:0">
            <path d="M 95.7 54.6 A 21.5 21.5 0 0 1 58.9 76.8" stroke="currentColor" stroke-opacity="0.55" stroke-width="11" stroke-linecap="butt"/>
            <circle cx="47.5" cy="66" r="21.5" stroke="currentColor" stroke-width="11"/>
            <circle cx="85.6" cy="43.1" r="8.5" fill="#ED4956"/>
          </svg>
          ${showLabel ? '<span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">Insta Unfollow</span>' : ''}
        `;

        navContainer.appendChild(btn);
      } else {
        // Clean floating fallback launcher on mobile web / compact layouts without left rail
        Object.assign(btn.style, {
          position: 'fixed',
          left: '16px',
          bottom: '72px',
          zIndex: '2147483630',
          width: '42px',
          height: '42px',
          borderRadius: '999px',
          border: '1px solid #2c2c2c',
          background: '#0a0a0a',
          color: '#f5f5f5',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          padding: '0',
        });
        btn.innerHTML = `
          <svg width="22" height="22" viewBox="0 0 128 128" fill="none">
            <path d="M 95.7 54.6 A 21.5 21.5 0 0 1 58.9 76.8" stroke="#8E8E8E" stroke-width="11"/>
            <circle cx="47.5" cy="66" r="21.5" stroke="#F5F5F5" stroke-width="11"/>
            <circle cx="85.6" cy="43.1" r="8.5" fill="#ED4956"/>
          </svg>
        `;
        document.body.appendChild(btn);
      }
    }

    ensureSidebarTrigger();
    const domObserver = new MutationObserver(() => {
      ensureSidebarTrigger();
    });
    domObserver.observe(document.body, { childList: true, subtree: true });
  },
});
