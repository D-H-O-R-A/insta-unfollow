/**
 * Insta Unfollow — Per-Browser Store-Compliant Manifest Configuration
 * Copyright (c) 2026 Diego Oris (https://diegooris.ch)
 * Licensed under the GNU General Public License v3.0 (GPL-3.0)
 */
import { defineConfig } from 'wxt';

export default defineConfig({
  srcDir: 'src',
  outDir: '.output',
  vite: () => ({
    esbuild: {
      jsx: 'automatic',
      jsxImportSource: 'preact',
    },
  }),
  manifest: ({ browser }) => {
    const base: Record<string, unknown> = {
      name: '__MSG_extName__',
      short_name: 'InstaUnfollow',
      description: '__MSG_extDescription__',
      default_locale: 'pt_BR',
      homepage_url: 'https://diegooris.ch',
      permissions: ['storage', 'alarms'],
      host_permissions: ['https://www.instagram.com/*'],
      content_security_policy: {
        extension_pages: "script-src 'self'; object-src 'self';",
      },
      icons: {
        16: 'icons/icon-16.png',
        32: 'icons/icon-32.png',
        48: 'icons/icon-48.png',
        96: 'icons/icon-96.png',
        128: 'icons/icon-128.png',
      },
      action: {
        default_title: 'Insta Unfollow',
        default_icon: {
          16: 'icons/icon-16.png',
          32: 'icons/icon-32.png',
          48: 'icons/icon-48.png',
        },
      },
      web_accessible_resources: [
        {
          resources: ['fonts/*.woff2', 'icons/*.svg', 'icons/*.png'],
          matches: ['https://www.instagram.com/*'],
        },
      ],
    };

    if (browser === 'chrome' || browser === 'edge') {
      base.minimum_chrome_version = '109';
      base.author = { email: 'contact@diegooris.ch' };
    } else if (browser === 'opera') {
      base.minimum_chrome_version = '109';
      base.developer = {
        name: 'Diego Oris',
        url: 'https://diegooris.ch',
      };
    } else if (browser === 'firefox') {
      base.author = 'Diego Oris (https://diegooris.ch)';
      base.developer = {
        name: 'Diego Oris',
        url: 'https://diegooris.ch',
      };
      base.browser_specific_settings = {
        gecko: {
          id: 'insta-unfollow@diegooris.ch',
          strict_min_version: '140.0',
          data_collection_permissions: {
            required: ['none'],
          },
        },
        gecko_android: {
          strict_min_version: '142.0',
        },
      };
    } else if (browser === 'safari') {
      base.author = 'Diego Oris (https://diegooris.ch)';
      base.browser_specific_settings = {
        safari: {
          strict_min_version: '16.4',
        },
      };
    }

    return base;
  },
});
