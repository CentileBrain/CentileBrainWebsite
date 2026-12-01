# Mobile and desktop update verification

Verified December 1, 2026, against the production build based on `e624c6f`. The repository matched `origin/main` before this work. Testing reproduced gaps in repeated hash navigation and identified unnecessary tutorial loading/animation restarts. Fixes preserve the existing routes, page hierarchy, calculators, scientific content and delivery transport.

## Tutorial animation

- Reuse successfully resolved React lazy types across visits. A cached revisit renders the document synchronously without flashing the loading fallback or invoking its loader again.
- Keep the existing four-topic navigation visible at the same position during cold loading and failure. Extracting its duplicated markup preserves its rendered structure and destinations.
- Keep the topic bar and long code document stationary. The heading uses the existing shared `page-arrival` transition (200 ms); reduced motion disables it. Native computed-style checks confirmed these rules override the shared navigation animation.
- Evict rejected lazy types so leaving and revisiting a failed page can recover. Explicit Retry still creates a fresh type, and the existing download deadline and error boundary remain intact.
- With a synthetic 1.2 second download delay, the desktop navigation remained at y=114 px with height=64 px before and after the document appeared. A synthetic HTTP 503 exposed Retry; Retry opened the tutorial at scroll position zero.

## Redirect scroll

- Preserve the immediate route reset and reapply over two animation frames after hash navigation and homepage snap layout settle. Cancel obsolete callbacks on navigation/unmount.
- Handle activation of the current internal destination, which HashRouter can ignore as a route change. Ignore modified clicks, downloads, new-tab links, unrelated anchors and external destinations.
- Reapply on native hash changes and when delayed tutorial navigation mounts.
- Native browser checks: all eight internal homepage cards and all eight internal footer destinations landed at y=0 on both mobile and desktop (32 destination checks). Repeated tutorial links after scrolling to y=2532 on mobile and y=2700 on desktop returned to zero. Browser Back/Forward returned to zero. Same-page Home activation was also checked during homepage scrolling.
- Regression checks cover all destinations, rapid route changes, repeated/current links, native hash events, modified/external clicks, query/history changes, restoration policy and listener/frame cleanup.

## Mobile and desktop layouts

All four tutorial pages and Contact passed 50 final native Chromium viewport checks at widths 320, 390, 580, 581, 768, 840, 841, 1024, 1440 and 1920 px. No page horizontal overflow was measured. Mobile touch-sized emulation, high-density image selection, the stacked contact layout, all four selected-topic states and tutorial code presentation were inspected visually.

The 320 px contact privacy dialog had cramped action text. A scoped mobile width/padding adjustment now keeps both actions on one line and the content scrollable. Desktop dialog dimensions are unchanged. The form's five text controls were missing programmatic label associations; stable input IDs now connect the existing labels. The custom consent checkbox also receives a visible keyboard-focus outline.

Mobile validation focuses the first invalid field. Local synthetic success with a long multiline message resets the fields and consent. A local HTTP 503 retains the draft and consent and re-enables Submit. Each fixture recorded exactly one request; no real message was sent. Existing regression cases additionally cover malformed email, missing fields/consent, duplicate submission, uncertain delivery, timeout/abort, late completion and cleanup.

Desktop pointer dropdown selection closes the menu and clears restored focus; keyboard Escape keeps focus on the select. Mobile selection updates the expected calculator URL, closes the menu and produces no horizontal overflow. The full repeated-dropdown regression suite passes. The high-density footer map selects the provider's `w=900` source at a 390 px, 2x viewport and retains the same tracker.

## Functionality and performance preservation

- `npm test`, `npm run check`, `npm run build` and `git diff --check` pass. Lint retains the same 13 advisory warnings and has zero errors. The old JSDOM textarea layout warning remains confined to component tests.
- App/router configuration, calculator workspace, calculator transport/preload/catalogue, contact delivery transport and all four scientific tutorial exports are byte-identical to the base commit. All 300 chart configurations and 600 scientific assets pass the existing suite.
- No runtime dependency, background request, preload policy or additional page-content download was introduced. Healthy and delayed local fixtures retain a peak of four outstanding calculator requests.
- Main/common JavaScript plus CSS increases by 1,464 gzip bytes, approximately 0.54%. Each tutorial chunk becomes about 1.4 KB smaller uncompressed. These are production asset measurements, not a real-user latency or frame-rate benchmark. Avoiding repeated loading surfaces and whole-document transforms removes work from tutorial transitions.
- Browser console review found the intentionally injected page-download error and unrelated extension errors; no additional application exception was observed.

Screenshots, the 50 viewport measurements and the bundle comparison are saved under `tmp/responsive-audit/` and are not deployed. `PRELOAD_FIXTURE_MODE=reference-slow` on the local fixture reproduces delayed tutorial loading; the existing `asset-failure` and `contact-failure` modes reproduce error recovery.

## Verification boundaries

Browser checks used desktop Chrome with responsive/mobile and reduced-motion emulation on the user's computer. Actual iOS Safari, Android devices and Firefox were not exercised. Hosted scientific computation and real EmailJS delivery were not run; deterministic local fixtures tested their integration boundaries. This audit does not claim to eliminate every possible browser or provider failure.
