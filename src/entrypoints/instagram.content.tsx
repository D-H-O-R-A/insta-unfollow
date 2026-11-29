/**
 * Insta Unfollow — Instagram Web Content Script Entrypoint
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 *
 * Uses pure DOM / SVG namespace creation (zero `.innerHTML` assignments)
 * for 100% TrustedTypes CSP & Mozilla AMO security compliance.
 */

import { render } from 'preact';
import { StudioApp } from '../ui/StudioApp';
import { buildFontFacesCss, STUDIO_STYLES } from '../ui/styles/studio-css';

const HOST_ID = 'insta-unfollow-studio-host';
const NAV_BTN_ID = 'insta-unfollow-nav-trigger';
const SVG_NS = 'http://www.w3.org/2000/svg';

function createBrandSvgElement(size: number, adaptiveColor: boolean): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 128 128');
  svg.setAttribute('fill', 'none');
  svg.style.flexShrink = '0';

  const arc = document.createElementNS(SVG_NS, 'path');
  arc.setAttribute('d', 'M 95.7 54.6 A 21.5 21.5 0 0 1 58.9 76.8');
  arc.setAttribute('stroke', adaptiveColor ? 'currentColor' : '#8E8E8E');
  if (adaptiveColor) arc.setAttribute('stroke-opacity', '0.55');
  arc.setAttribute('stroke-width', '11');
  arc.setAttribute('stroke-linecap', 'butt');

  const ring = document.createElementNS(SVG_NS, 'circle');
  ring.setAttribute('cx', '47.5');
  ring.setAttribute('cy', '66');
  ring.setAttribute('r', '21.5');
  ring.setAttribute('stroke', adaptiveColor ? 'currentColor' : '#F5F5F5');
  ring.setAttribute('stroke-width', '11');

  const dot = document.createElementNS(SVG_NS, 'circle');
  dot.setAttribute('cx', '85.6');
  dot.setAttribute('cy', '43.1');
  dot.setAttribute('r', '8.5');
  dot.setAttribute('fill', '#ED4956');

  svg.appendChild(arc);
  svg.appendChild(ring);
  svg.appendChild(dot);
  return svg;
}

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

    // 3. Inject subtle native button into Instagram's navigation rail
    function ensureSidebarTrigger() {
      if (document.getElementById(NAV_BTN_ID)) return;

      const homeAnchor = document.querySelector('a[href="/"]');
      const navContainer = homeAnchor?.closest('div')?.parentElement?.parentElement;

      const btn = document.createElement('button');
      btn.id = NAV_BTN_ID;
      btn.type = 'button';
      btn.title = 'Insta Unfollow';
      btn.setAttribute('aria-label', 'Insta Unfollow');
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

        btn.appendChild(createBrandSvgElement(24, true));

        const railWidth = navContainer.getBoundingClientRect().width;
        if (railWidth > 130) {
          const span = document.createElement('span');
          span.textContent = 'Insta Unfollow';
          Object.assign(span.style, {
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          });
          btn.appendChild(span);
        }

        navContainer.appendChild(btn);
      } else {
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
        btn.appendChild(createBrandSvgElement(22, false));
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
