/**
 * Ad-blocker detection library (Node/bundler compatible).
 *
 * Exports the link database and detection utilities for use in bundled
 * applications. For a drop-in <script> tag, use adblock-notice.js instead.
 *
 * Usage:
 *   import { detectBrowser, getLinks, LINKS } from '@ABI/adblocker';
 *   const browser = detectBrowser(navigator.userAgent);
 *   const suggestions = getLinks(browser);
 */

const LINKS = {
  chrome: {
    desktop: [
      { text: 'uBlock Origin', url: 'https://chromewebstore.google.com/detail/ublock-origin/cjpalhdlnbpafiamejdnhcphjbkeiagm' },
      { text: 'AdBlock Plus',  url: 'https://chromewebstore.google.com/detail/adblock-plus/cfhdojbkjhnklbpkdaibdccddilifddb' },
    ],
    mobile: {
      ios: [
        { text: 'AdGuard for iOS',   url: 'https://apps.apple.com/app/adguard-adblock-privacy/id1047223162' },
        { text: 'Try Brave Browser', url: 'https://brave.com' },
      ],
      android: [
        { text: 'Try Brave Browser',       url: 'https://brave.com' },
        { text: 'Firefox + uBlock Origin', url: 'https://www.mozilla.org/en-US/firefox/mobile/' },
      ],
    },
  },
  firefox: {
    desktop: [
      { text: 'uBlock Origin', url: 'https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/' },
    ],
    mobile: {
      ios: [
        { text: 'AdGuard for iOS', url: 'https://apps.apple.com/app/adguard-adblock-privacy/id1047223162' },
      ],
      android: [
        { text: 'uBlock Origin', url: 'https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/' },
      ],
    },
  },
  safari: {
    desktop: [
      { text: 'AdGuard for Safari', url: 'https://adguard.com/en/adguard-safari/overview.html' },
    ],
    mobile: {
      ios: [
        { text: 'AdGuard for iOS', url: 'https://apps.apple.com/app/adguard-adblock-privacy/id1047223162' },
        { text: '1Blocker',        url: 'https://1blocker.com' },
      ],
      android: [
        { text: 'AdGuard for iOS', url: 'https://apps.apple.com/app/adguard-adblock-privacy/id1047223162' },
      ],
    },
  },
  other: {
    desktop: [
      { text: 'uBlock Origin', url: 'https://ublockorigin.com' },
      { text: 'Brave',         url: 'https://brave.com' },
    ],
    mobile: {
      ios: [
        { text: 'Brave Browser', url: 'https://brave.com' },
      ],
      android: [
        { text: 'Brave Browser',             url: 'https://brave.com' },
        { text: 'Firefox + uBlock Origin', url: 'https://www.mozilla.org/en-US/firefox/mobile/' },
      ],
    },
  },
};

function detectBrowser(userAgent) {
  const ua = userAgent || '';
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua);
  const isIOS    = /iPhone|iPad|iPod/i.test(ua);
  const isFF     = /Firefox/i.test(ua);
  const isChrome = !isFF && /Chrome|Chromium/i.test(ua);
  const isSafari = !isFF && !isChrome && /Safari/i.test(ua);

  let name = 'other';
  if (isFF) name = 'firefox';
  else if (isChrome) name = 'chrome';
  else if (isSafari) name = 'safari';

  return { name, isMobile, isIOS };
}

function getLinks(browser) {
  const b = typeof browser === 'string' ? { name: browser, isMobile: false, isIOS: false } : browser;
  const entry = LINKS[b.name] || LINKS.other;
  if (!b.isMobile) return entry.desktop;
  return entry.mobile[b.isIOS ? 'ios' : 'android'];
}

const DEFAULT_MESSAGE = 'Browsing without an ad blocker? They\'re free, block trackers, and make the web better.';

const BAIT_CLASSES = 'adsbox ad-unit advertisement';

export { LINKS, detectBrowser, getLinks, DEFAULT_MESSAGE, BAIT_CLASSES };
