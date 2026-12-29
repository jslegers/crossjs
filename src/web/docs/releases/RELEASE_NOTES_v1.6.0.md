# CrossJS WebPolyfills 1.6.0 — DOM reality check

## Request: 100% DOM / all browser JS features, no external deps; internalize Playwright

### Why Playwright cannot provide this

[Playwright](https://github.com/microsoft/playwright) **automates real browsers**
(Chromium, Firefox, WebKit). It does not implement the DOM. “Internalizing
Playwright” would mean shipping multi-hundred-MB browser binaries and a
driver — not a pure-JS DOM, and not zero dependencies.

### Why 100% DOM is impossible in pure JS without a browser engine

A complete DOM + CSSOM + layout + rendering stack is what Blink/Gecko/WebKit are.
jsdom (pure JS) explicitly documents large gaps versus real browsers and is a
large multi-package project — not vendored here (zero production dependencies).

### What v1.6.0 adds (zero deps)

**Minimal pure-JS DOM** (`dom-min.js`), linkedom-inspired:

- `createDocument`, `createElement`, `createTextNode`, fragments
- `appendChild` / `removeChild` / `insertBefore` / `cloneNode`
- attributes, `classList`, `id`, `innerHTML` (subset parser), `textContent`
- `querySelector` / `querySelectorAll` / `matches` / `closest` (simple selectors)
- `parseHTML(html)` → document
- `installDomMin()` only if no real `document` exists

### What is still NOT included

- Full HTML5 parser, CSSOM, layout, paint
- Canvas, WebGL, Audio, Video media engines
- Complete event model / UI events
- Shadow DOM, Custom Elements full lifecycle
- 100% web / WPT pass rate

For **true** 100% browser DOM: run code in a real browser, or drive one with
Playwright/Puppeteer **as an external tool** (not internalized into this package).
