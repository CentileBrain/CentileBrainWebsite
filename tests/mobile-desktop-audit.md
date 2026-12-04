# Mobile and desktop update verification

## December 2 tutorial pointer-focus ring correction

The embedded tutorial Bootstrap stylesheet applied a 5 px automatic blue outline to pointer-focused links, even when `:focus-visible` was false. A tutorial-navigation-only `:focus:not(:focus-visible)` override now removes that extra outline. Keyboard focus retains the shared 2 px solid indicator. No slider geometry, animation, route or scrolling code changed.

All four topic selections passed at desktop 1440 px and mobile 390 px: no pointer outline, no overflow and destination y=0. Native computed styles confirm the tutorial highlight's gradient, border, radius and shadow exactly match the shared Explore section highlight. Keyboard Tab focus remains visible. Formatting/lint and production build pass, with the existing 13 lint warnings. Evidence is in `tmp/tutorial-highlight-ring/`. The refreshed localhost tutorial preview remains open; nothing was committed, pushed or deployed.

## December 2 redirect-to-top smoothing

### Scroll coordination

The scroll reset previously ran unconditionally during route commit, subsequent animation frames, native hash notification and reference-document readiness. Its same-destination click listener also ran after the router changed the URL, so a new navigation could be mistaken for a repeated click. An instrumented production-bundle Generate Models redirect recorded six `scrollTo` calls; the corrected build records one. Both sampled baselines settled at zero, so the call reduction demonstrates duplicate work rather than a reproduction of the user's exact visual stutter on their hardware.

The repeated-link check now runs in capture before URL changes. One navigation guard holds smooth-scroll/snap/anchoring suppression through settlement and restores the exact previous inline values/priorities on user input, timeout or cleanup. The two bounded frame callbacks and native hash/readiness notifications only correct an actual nonzero position. The existing late-restoration protection remains. Reference-document readiness is handled by the active guard, so it cannot yank the page back after intentional input released that guard.

### Transition polish

Page-to-page arrivals use a 280 ms opacity fade with `cubic-bezier(0.22, 1, 0.36, 1)`. There is no whole-page translation, scaling, blur, navigation delay, overlay or input blocking. The shared controls entrance now moves steadily from 8 px to zero, removing its prior -1 px overshoot; model and tutorial retain matching controls timing. The persistent tutorial highlight and topic-content fade remain. Reduced motion disables the new arrival fade. Static page layout, scientific exports and calculator code are unchanged by this follow-up.

### Desktop/mobile redirects and interaction

All 32 internal homepage-card/footer redirects passed again at 1440×844 and 390×844 with an injected scroll to y=780 after 180 ms. Each destination, width and window/HTML/body offset was checked. All 24 animation-frame scroll samples for each destination remained zero, including the forced-restoration cases. These cases had at most three `scrollTo` calls: the navigation, the intentional test injection and its correction. The test instrumentation is fixture-only and is not included in the website build.

Twelve additional tutorial cases cover all four topics at both sizes, repeated-link activation from y=583.5 desktop/y=648.5 mobile, and Back/Forward. The navigation backend node remains the same and no horizontal overflow occurs. The actual development server's Generate Models action also returns to zero at both widths. With a cold reference download at a short mobile viewport, keyboard scrolling releases the guard and restores inline styles; document completion preserves intentional scrolling. A synthetic calculator draft and its iframe backend node survive a tutorial visit and return. Computed styles confirm the same 280 ms page fade on model and tutorial and no page transform.

### Checks and limits

`npm test`, `npm run check`, `npm run build` and `git diff --check` pass; the same 13 advisory lint warnings remain. New regressions cover router URL mutation during click bubbling, duplicate hash/readiness notifications, no redundant resets on settled frames, and late content readiness after user scrolling. Relative to the preceding local build, combined main JavaScript/CSS increases by 578 uncompressed bytes (192 gzip bytes); each tutorial chunk changes by one byte. No dependency, production polling, startup request or scientific computation is added. Frame sampling here measures scroll stability, not compositor frame rate or real-user performance.

Evidence is in `tmp/scroll-transition-polish/`. Testing used Chromium viewport emulation, not physical devices, Safari or Firefox. Temporary fixture servers were stopped, and the existing port-8000 preview was refreshed and retained at `/tutorial`. Work remains local and uncommitted; nothing was pushed or deployed.

## December 2 tutorial alignment correction — sliding selection and content entrance

This supersedes the earlier transition claim below. Matching only the navigation/heading entrance did not match both model behaviors: tutorial topic changes recreated the navigation and heading. The tutorial now keeps the existing Header → navigation → main/article/heading DOM order inside one persistent tutorial shell. Only the selected lazy document changes. Scientific exports, calculator implementation and routes retain their existing behavior.

### Animation comparison

Native browser computed styles were compared with `/model`: the navigation enters once with `motion-settle`, 300 ms, 30 ms delay and `cubic-bezier(0.19, 1, 0.22, 1)`; the selected face slides using the model's 200 ms `cubic-bezier(0.22, 0.68, 0.32, 1)` transition; the document content fades with `calculator-reveal`, 440 ms and `cubic-bezier(0.4, 0, 0.2, 1)`. The heading and article have no movement animation. The existing selected-face colors, border, underline and shadow remain. Browser backend node identities confirm the navigation and indicator persist across topic selections. A single ResizeObserver follows responsive layout changes, with a resize-listener fallback and cleanup; there is no animation polling or new dependency.

### Responsive and interaction checks

All four topics passed indicator alignment and no-overflow assertions at 320, 390, 768 and 1440 px (16 cases). At 320 px the first row is 62.8 px tall while the second is 48 px; the indicator follows the actual active link rather than assuming equal rows. Sixteen further desktop/mobile cases cover keyboard activation, repeated selection, manual scrolling followed by topic changes, and Back/Forward. Scrolled-document switches returned from y=564.5 desktop and y=594 mobile to zero. Additional reduced-motion and rapid-retarget checks passed; reduced motion disables both entrance/fade animations and sets selection transitions to zero. The controls keep their DOM identity and keyboard focus between topics.

### Redirect checks

All 32 internal homepage-card/footer actions passed again at 1440×844 and 390×844, with synthetic restoration to y=780 injected 180 ms after navigation. Each resulting route, viewport width, window/HTML/body offsets and recorded late-restoration offset were verified. All final offsets were zero. Earlier broader route coverage is recorded below; these 32 cases were rerun against this implementation.

### Loading, recovery and retained functionality

Production-bundle tests with delayed reference chunks keep exactly one header and one navigation while loading and after completion, with the same navigation node. A synthetic HTTP 503 displays Retry, recovers successfully and retains that navigation. Calculator state verification uses local synthetic calculator frames: the SV frame's backend node and an entered draft survive a tutorial visit and return. A pointer input during synthetic restoration missed its moving target; it was not counted as successful navigation, and keyboard activation verified the actual return and preserved input. Scientific calculations themselves were not changed or recertified. Final localhost inspection showed one header, one tutorial navigation, loaded article and y=0; no new runtime error appeared beyond existing legacy Ant Design warnings and the intentional fixture failure.

### Automated checks and performance scope

`npm test`, `npm run check`, `npm run build` and `git diff --check` pass. New regressions exercise 80 topic selections, persistent controls/focus, document replacement, single embedded loading navigation, observer cleanup and resize fallback cleanup. The same 13 advisory lint warnings remain. Relative to the preceding local build, combined main JavaScript/CSS grows by 4,128 uncompressed bytes (651 gzip bytes using the same Python gzip method); each tutorial chunk grows by 434 uncompressed bytes. Existing lazy loading, calculator caching and preload policies remain. These are asset and behavior checks, not a frame-rate or real-user performance benchmark.

Evidence is saved in `tmp/tutorial-animation-alignment/`, including computed motion comparison, geometry/navigation results, delayed-restoration results, download recovery, calculator state, build comparison and screenshots. Browser tests used Chromium desktop/mobile viewport emulation; physical devices, Safari and Firefox were not exercised. The existing port-8000 development server and refreshed tutorial preview remain available. Test-only servers were stopped. All work is local and uncommitted; nothing was pushed or deployed.

## December 2 model-matched transition and complete localhost retest

### Tutorial transition

The tutorial tabs and heading now use the model controls' exact entrance: `motion-settle`, 300 ms, a 30 ms delay, and `cubic-bezier(0.19, 1, 0.22, 1)`. Computed-style assertions compare all four properties against `/model`. Reduced motion disables both tutorial animations. The long scientific article remains stationary, avoiding whole-document movement and nested animation. No page hierarchy, scientific text or calculator implementation changed for this update.

### Redirect coverage

All 170 internal navigation/scroll cases passed at desktop/mobile viewport sizes. Every assertion checked the resulting route and window, HTML, body and header positions, rather than treating an input dispatch as successful navigation.

| Cases | Count across both sizes |
| --- | ---: |
| Homepage cards | 16 |
| Internal footer links | 16 |
| Internal header/menu links | 16 |
| Every tutorial-topic pair, including repeated selections | 32 |
| Every Explore tab pair | 8 |
| Every BrainAGE tab pair | 18 |
| Model self-link | 2 |
| Seven tutorial/model-guide actions | 14 |
| Back/Forward, query changes, trailing slash, alias, unknown-route recovery and direct Privacy entries | 16 |
| Homepage/footer navigation with injected scroll restoration after 180 ms | 32 |
| Total | 170 |

The normal navigation sizes were 1440×900 and 390×844. Sixteen further tutorial layout checks explicitly confirmed widths of 320, 390, 768 and 1440 px with no horizontal page overflow. Keyboard activation was used for header/section controls where the in-app browser refused fractional iframe input coordinates. Tutorial pointer tests used stable scrolled positions; an input that missed a moving control was not counted as a redirect. Browser viewport overrides were reset afterward.

### Outbound history correction

The eHarmonize card revealed a browser Back loop: assigning an external destination to `location.href` retained the intermediate local redirect route. All 14 external route callbacks now use `location.replace` instead. Their destinations and all route paths are unchanged. On desktop and mobile, eHarmonize opens GitHub at y=0 and Back returns to the homepage at y=0. The header still opens a separate tab, preserves the originating page, and closes the mobile menu. Other third-party profile destinations were source-validated, not individually certified for provider availability or their own scrolling behavior.

### Functionality and performance

Contact privacy opens in place, invalid submissions focus First Name and show four field errors, and no real email was sent. Cortical Thickness selects the existing `CT-FEMALE` calculator after its normal debounce. The active SV calculator retains the same backend DOM node across a tutorial visit and return. The existing complete regression suite, formatting/lint, production build and diff checks pass; lint retains the same 13 advisory warnings.

Relative to the previous local build, main JavaScript grows by 56 uncompressed bytes and CSS by 336. Using the same gzip implementation/settings for both measurements, their combined compressed increase is 13 bytes. Common JavaScript and all five lazy reference chunks are byte-identical. No dependency, startup request, polling loop or scientific computation was added; this is an asset/behavior comparison, not a real-user frame-rate benchmark.

Machine-readable results, build comparisons, logs and screenshots are saved under `tmp/redirect-animation-audit/`. The visible preview remains `http://localhost:8000/#/tutorial`. Tests used the in-app browser with desktop/mobile viewport emulation; physical devices and Safari/Firefox were not exercised. All changes remain local and uncommitted. Nothing was pushed or deployed.

## December 2 delayed-restoration correction

The earlier reset still stopped after two animation frames. A new test-only `scroll-restore` fixture injects a scroll to y=780 after 180 ms, then records the position after two further frames. With the prior production bundle this reproduces the failure: the tutorial settles at y=780 and the header at y=-780. With the corrected bundle both settle at zero. This is a controlled reproduction of the timing gap; the exact source of the user's browser restoration was not established.

Each navigation now keeps a one-second, event-driven scroll guard. It corrects late viewport/root/body restoration, and releases immediately on pointer, touch, wheel or keyboard input. It also cancels pending reset frames when released, clears its deadline/listeners on navigation or unmount, and does no continuous polling. The existing scientific/calculator architecture and visual structure are preserved.

All 32 desktop/mobile homepage card/footer redirects passed after the fixture's delayed restoration attempt. Tests first provide real scroll input before reaching a card, matching the user's interaction and releasing the homepage guard. In the existing localhost tab, Generate Models opened the tutorial at y=0, intentional scrolling reached y=907, and selecting Cortical Thickness returned to y=0. The existing tab was reloaded with the new code and left at `http://localhost:8000/#/tutorial`.

Regression checks verify restoration occurring after both animation frames and that wheel input releases the guard. `npm test`, `npm run check`, `npm run build` and diff checks pass; the same 13 lint warnings remain. Evidence is in `tmp/scroll-guard-fix/`. The fixture accepts `PRELOAD_FIXTURE_BUNDLE` to compare a prior bundle with the current build. This remains local and uncommitted; nothing was pushed or deployed.

## December 2 retained-scroll follow-up

The scroll helper now resets the actual document scrolling element, HTML element and body as well as the window. It temporarily disables smooth scrolling, scroll snapping and scroll anchoring while resetting, then restores each inline value and priority. This closes a gap in the earlier tests, which checked viewport reset calls without asserting retained root/body offsets. A persisted browser page restoration also resets the position; an ordinary initial `pageshow` does not interrupt manual scrolling.

Local browser verification includes a coordinate click on Generate Models after activating the homepage's smooth slide navigation, all eight internal cards and eight internal footer links on desktop/mobile (32 checks), a repeated tutorial link from y=2532, and browser Back. Window, HTML and body offsets were zero, the header was at y=0, and no temporary inline scrolling styles remained. Evidence is saved in `tmp/scroll-reset-fix/`.

The regression suite now seeds nonzero document/body offsets and verifies they are cleared even when the viewport scroll API is stubbed. It also covers persisted page restoration, non-persisted initial load, and listener cleanup. Tests, formatting/lint, production build and diff checks pass; the same 13 advisory lint warnings remain. This supersedes the earlier link-only follow-up's byte-identical-main-JavaScript statement: the scroll helper now changes, while the route hierarchy, animation CSS, scientific/calculator code, and existing seven local link fixes are preserved. No continual polling, dependency, commit, push or deployment was added.

## December 2 live retest and local preview

This follow-up is local only. Nothing was committed, pushed or deployed. The existing development server remains available at `http://localhost:8000/#/tutorial`.

### Live tutorial transitions

Retested all four topics at 1440 px desktop and 390 px mobile widths, including eight topic selections at each size, cold/cached visits, long-page scrolling and repeated selection of the current topic. The navigation stayed at y=114 px on desktop and y=88 px on mobile. Repeated links returned from y=2700 and y=2532 respectively to y=0. No transition stutter was reproduced during these checks. Computed styles confirm stationary navigation/document surfaces and the existing 200 ms heading transition; reduced motion disables that transition. The narrow 320 px layout was also inspected visually.

### Live redirects

All 32 internal homepage card/footer checks and 16 header-menu checks reached the top on desktop/mobile. Mobile menus closed after selection. Browser Back/Forward also returned to y=0. No application exception was observed on the live test tab.

Testing the in-document actions identified an additional failure: the BrainAGE tutorial's developmental-calculator link still used `#/brainAGE`, an obsolete route that falls back to Home. This was reproduced on the public website. The seven actions across the four tutorials and the model guide also hard-coded the public hostname, causing localhost review to leave the preview.

### Local corrections and validation

Only the seven hrefs were changed: internal links use the current host/path, and the developmental action uses the existing `#/brainAge_developmental` route. The rest of the five exported documents is byte-identical after normalizing those hrefs. Regression checks now validate all seven destinations on localhost, a nested hosting path and the production origin.

All seven corrected actions passed native desktop clicks and mobile taps on their visible text fragments, retained the localhost origin, and reached the intended route at y=0 (14 checks). For wrapped inline links, the automation's bounding-box centre sometimes falls between text lines; those actions were verified by tapping a visible text fragment rather than treating a whitespace click as navigation. Sixteen local tutorial layouts at 320, 390, 768 and 1440 px passed without horizontal overflow. Rapid topic switching and repeated-topic scroll reset also passed locally.

`npm test`, `npm run check`, `npm run build` and `git diff --check` pass. Formatting/lint retains the same 13 advisory warnings; development React StrictMode still reports the existing legacy Ant Design ref/context warnings. No production framework or dependency migration was made.

The rebuilt `index.js`, `common.js` and `index.css` are byte-for-byte identical to the live baseline. The five lazy reference chunks together shrink by 161 uncompressed bytes; their combined gzip size shrinks by three bytes. Router configuration, scroll logic, animation CSS, calculator code, preloading, delivery transport, scientific snippets and layouts remain unchanged. Screenshots and machine-readable results are under `tmp/live-recheck-2026-12-02/`.

Browser coverage is desktop Chrome with mobile/responsive and reduced-motion emulation, not physical iOS/Android devices or a Safari/Firefox certification. No real contact submission or scientific computation was performed. The public site's obsolete BrainAGE action remains unchanged because deployment was explicitly excluded.

## December 1 deployed verification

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
