/**
 * Ad-blocker detection and gentle suggestion notice.
 *
 * Drop this script into any page. It creates a bait element targeted by
 * common ad-blocker filter lists, waits 150ms, and if the bait is still
 * visible (no blocker running), shows a dismissible banner suggesting
 * the user install one.
 *
 * Configure via window.AdBlockNoticeConfig BEFORE this script loads:
 *
 *   window.AdBlockNoticeConfig = {
 *     message:    'Custom message text',
 *     storageKey: 'my_dismissed_key',   // localStorage key for dismiss state
 *     links:      [{ text: 'uBlock', url: 'https://...' }],  // override auto-detected links
 *     cssClass:   'my-notice',          // extra class on the notice container
 *   };
 */
(function () {
  'use strict';

  var cfg = window.AdBlockNoticeConfig || {};
  var STORAGE_KEY = cfg.storageKey || 'adblock_notice_dismissed';
  var DEFAULT_MESSAGE = 'Browsing without an ad blocker? They\'re free, block trackers, and make the web better.';

  var ua = navigator.userAgent;
  var isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(ua);
  var isIOS    = /iPhone|iPad|iPod/i.test(ua);
  var isFF     = /Firefox/i.test(ua);
  var isChrome = !isFF && /Chrome|Chromium/i.test(ua);
  var isSafari = !isFF && !isChrome && /Safari/i.test(ua);

  var LINKS = {
    chrome: {
      desktop: [
        { text: 'uBlock Origin', url: 'https://chromewebstore.google.com/detail/ublock-origin/cjpalhdlnbpafiamejdnhcphjbkeiagm' },
        { text: 'AdBlock Plus',  url: 'https://chromewebstore.google.com/detail/adblock-plus/cfhdojbkjhnklbpkdaibdccddilifddb' }
      ],
      mobile: isIOS
        ? [{ text: 'AdGuard for iOS',   url: 'https://apps.apple.com/app/adguard-adblock-privacy/id1047223162' },
           { text: 'Try Brave Browser', url: 'https://brave.com' }]
        : [{ text: 'Try Brave Browser',       url: 'https://brave.com' },
           { text: 'Firefox + uBlock Origin', url: 'https://www.mozilla.org/en-US/firefox/mobile/' }]
    },
    firefox: {
      desktop: [{ text: 'uBlock Origin', url: 'https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/' }],
      mobile: isIOS
        ? [{ text: 'AdGuard for iOS', url: 'https://apps.apple.com/app/adguard-adblock-privacy/id1047223162' }]
        : [{ text: 'uBlock Origin',   url: 'https://addons.mozilla.org/en-US/firefox/addon/ublock-origin/' }]
    },
    safari: {
      desktop: [{ text: 'AdGuard for Safari', url: 'https://adguard.com/en/adguard-safari/overview.html' }],
      mobile: [
        { text: 'AdGuard for iOS', url: 'https://apps.apple.com/app/adguard-adblock-privacy/id1047223162' },
        { text: '1Blocker',        url: 'https://1blocker.com' }
      ]
    },
    other: {
      desktop: [{ text: 'uBlock Origin', url: 'https://ublockorigin.com' }, { text: 'Brave', url: 'https://brave.com' }],
      mobile:  [{ text: 'Brave Browser', url: 'https://brave.com' }, { text: 'Firefox + uBlock Origin', url: 'https://www.mozilla.org/en-US/firefox/mobile/' }]
    }
  };

  function getAutoLinks() {
    var b = isFF ? 'firefox' : isChrome ? 'chrome' : isSafari ? 'safari' : 'other';
    return LINKS[b][isMobile ? 'mobile' : 'desktop'];
  }

  function buildLinks(container) {
    var links = cfg.links || getAutoLinks();
    links.forEach(function (l) {
      var a = document.createElement('a');
      a.href = (l.url && /^https?:\/\//i.test(l.url)) ? l.url : '#';
      a.textContent = l.text;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      container.appendChild(a);
    });
  }

  function createBait() {
    var bait = document.createElement('div');
    bait.className = 'adsbox ad-unit advertisement';
    bait.id = 'ad-detection-bait';
    bait.setAttribute('aria-hidden', 'true');
    bait.style.cssText = 'height:1px;position:absolute;left:-9999px';
    document.body.appendChild(bait);
    return bait;
  }

  function createNotice() {
    var notice = document.createElement('div');
    notice.id = 'adblock-notice';
    notice.className = 'adblock-notice' + (cfg.cssClass ? ' ' + cfg.cssClass : '');
    notice.setAttribute('role', 'status');
    notice.setAttribute('aria-live', 'polite');
    notice.style.display = 'none';

    var text = document.createElement('span');
    text.className = 'adblock-notice-text';
    text.id = 'adblock-notice-text';
    notice.appendChild(text);

    var links = document.createElement('div');
    links.className = 'adblock-notice-links';
    links.id = 'adblock-notice-links';
    notice.appendChild(links);

    var close = document.createElement('button');
    close.className = 'adblock-notice-close';
    close.id = 'adblock-notice-close';
    close.setAttribute('aria-label', 'Dismiss ad block notice');
    close.textContent = 'Dismiss';
    notice.appendChild(close);

    document.body.appendChild(notice);
    return notice;
  }

  function showNotice() {
    var notice = document.getElementById('adblock-notice') || createNotice();
    var textEl = document.getElementById('adblock-notice-text');
    if (textEl) textEl.textContent = cfg.message || DEFAULT_MESSAGE;
    var linksEl = document.getElementById('adblock-notice-links');
    if (linksEl && !linksEl.hasChildNodes()) buildLinks(linksEl);
    notice.style.display = 'flex';
    notice.classList.add('is-visible');
  }

  function dismissNotice() {
    var notice = document.getElementById('adblock-notice');
    if (notice) notice.style.display = 'none';
    try { localStorage.setItem(STORAGE_KEY, '1'); } catch (e) {}
  }

  window.showAdBlockNotice    = showNotice;
  window.dismissAdBlockNotice = dismissNotice;

  document.addEventListener('DOMContentLoaded', function () {
    var closeBtn = document.getElementById('adblock-notice-close');
    if (closeBtn) closeBtn.addEventListener('click', dismissNotice);
    try { if (localStorage.getItem(STORAGE_KEY)) return; } catch (e) {}
    if (new URLSearchParams(window.location.search).get('debug_adblock') === '1') {
      showNotice();
      return;
    }
    var bait = document.getElementById('ad-detection-bait') || createBait();
    setTimeout(function () {
      var s = getComputedStyle(bait);
      var hiddenByCSS    = s.display === 'none' || s.visibility === 'hidden';
      var removedFromDOM = bait.offsetParent === null && bait.offsetHeight === 0;
      if (!hiddenByCSS && !removedFromDOM) showNotice();
    }, 150);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var notice = document.getElementById('adblock-notice');
    if (notice && notice.style.display !== 'none') dismissNotice();
  });
})();
