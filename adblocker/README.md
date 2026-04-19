# Ad-Blocker Detection Notice

Detects whether the user is running an ad blocker and, if not, shows a
gentle, dismissible suggestion to install one. Browser- and platform-aware
link suggestions (Chrome/Firefox/Safari, desktop/mobile/iOS).

## Files

- **`adblock-notice.js`** — Self-contained drop-in `<script>`. Creates its own
  DOM elements, runs detection, shows/hides the notice. No dependencies.
- **`index.js`** — ES module exporting the link database and detection utilities
  for use in bundled apps (Vite, webpack, etc.).

## Quick Start (HTML include)

```html
<!-- Optional: configure before the script loads -->
<script>
  window.AdBlockNoticeConfig = {
    message: 'Consider installing an ad blocker.',
    storageKey: 'my_site_dismissed',
  };
</script>
<script src="https://raw.githubusercontent.com/tclancy/abi/refs/heads/main/adblocker/adblock-notice.js"></script>
```

The script creates a bait element (class names targeted by common filter
lists), waits 150ms, and if the bait is still visible (no blocker), shows a
dismissible banner. Dismissed state is saved to `localStorage`.

## Configuration (`window.AdBlockNoticeConfig`)

| Key          | Type     | Default                          | Description                        |
|--------------|----------|----------------------------------|------------------------------------|
| `message`    | string   | Generic "install a blocker" text  | Notice message text                |
| `storageKey` | string   | `adblock_notice_dismissed`       | localStorage key for dismiss state |
| `links`      | array    | Auto-detected per browser/OS     | Override suggestion links          |
| `cssClass`   | string   | (none)                           | Extra CSS class on notice element  |

## Styling

The notice uses these CSS classes — style them in your own stylesheet:

- `.adblock-notice` — outer container (default `display: none`, set to `flex` when shown)
- `.adblock-notice-text` — message text
- `.adblock-notice-links` — link container
- `.adblock-notice-links a` — individual suggestion links
- `.adblock-notice-close` — dismiss button
- `.is-visible` — added when the notice is shown

## Library Usage (ESM)

```js
import { detectBrowser, getLinks, LINKS } from './index.js';

const browser = detectBrowser(navigator.userAgent);
const suggestions = getLinks(browser);
// => [{ text: 'uBlock Origin', url: '...' }, ...]
```
