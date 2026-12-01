# CentileBrain website failure audit

Audited December 1, 2026. The expanded regression suite, production build, formatting/lint checks, clean installation, and clean-install production build pass. This follow-up adds recovery for failed reference pages, stalled chart rendering and stalled contact delivery, fixes broken links and blank unknown routes, preserves the site title during navigation, and removes unused dependencies. Normal page styling and calculator sessions are preserved. Legacy dependency advisories and external-provider limitations remain.

## Framework and execution environment

| Component | Installed version or behavior |
| --- | --- |
| React and React DOM | 16.14.0 |
| React Router DOM | 5.3.0 with HashRouter |
| Material UI | 4.12.4 |
| Ant Design | 2.13.14 |
| Production build | atool-build 1.0.8 resolves its nested Webpack 1.15.0 |
| Development compiler | dora-plugin-webpack imports atool-build/lib/webpack, which runs the same nested Webpack 1.15.0 |
| Additional build peer | Webpack 4.47.0 is now explicitly declared for packages such as friendly-errors-webpack-plugin; it is not the development compiler |
| Component test DOM | JSDOM 8.5.0 |
| Current Node runtime | 18.20.7 |

The earlier audit inferred a different development compiler from package resolution alone. Inspecting the executed plugin corrects that inference: both build paths run atool-build’s Webpack 1 wrapper. A clean development launch compiled successfully. Production asset failures were still tested against `dist`, because component tests do not exercise the emitted loader. `.npmrc` records the legacy peer-resolution mode used by the lockfile; a plain `npm ci` now succeeds in an isolated copy with lifecycle scripts enabled.

## Reproduced failures and fixes

| Failure | Reproduction | Fix and regression |
| --- | --- | --- |
| Missing abort API leaves chart initialization rejected and its loading state active | Execute the viewer with `AbortController` unavailable | Construct the controller inside the existing error handler. `curveViewerCompatibilityChecks` verifies visible failure feedback, an available Retry control, and cleared loading state. |
| Malformed but valid JSON can reach Plotly and produce misleading output | Supply empty or non-array traces, a missing layout, or an invalid configuration | Validate the application export contract before drawing. All 300 production chart payloads satisfy the guard. |
| Invalid contact submissions accumulate callbacks and can update after navigation | Submit an invalid form 20 times, then unmount it before the 10 ms callback | Keep one timer, cancel the previous timer, and clear it on unmount. `contactCleanupChecks` verifies one pending callback followed by zero after unmount. |
| Failed reference download remains cached pending | Return 503 for a tutorial chunk, or hold its download past 15 seconds | [ReferencePage](../src/ReferencePage.jsx) loads the script before calling the legacy require.ensure, shares pending/successful loads, removes failed attempts and exposes in-page Retry. React.lazy receives a fresh lazy type on retry, avoiding its rejected-promise cache. A local boundary also contains reference-component rendering failures. All five reference pages loaded in the production browser. |
| A chart render can remain busy after the fetch finishes | Leave Plotly.newPlot pending after valid compressed data arrives | A 15 second deadline covers fetch, body and rendering. Failed targets are detached and purged; late completion cannot overwrite a retry. Regression checks exercise a stalled draw, retry, then the abandoned render finishing. A real production chart still renders successfully after a synthetic 503. |
| Contact delivery can keep Submit disabled indefinitely | Hold the response beyond 30 seconds | [The bounded transport](../src/Contact/sendContactForm.js) keeps the same EmailJS endpoint, service/template/public key and multipart fields, adding native XHR timeout handling. An uncertain-delivery message retains text and consent; there is no automatic resend. The native browser timeout path and normal success were tested against a local mock. No real email was sent. |
| Broken reference links point at the local site | Four HTML exports wrap the neuroHarmonize URL in parentheses | Remove the URL’s surrounding parentheses without changing its text or layout. Reference-link checks reject malformed destinations across all five exports. |
| Unknown hash routes render an empty surface | Open a nonexistent route | A final redirect opens the homepage; valid routes keep their existing behavior. Verified in the production browser. |
| The tab title disappears after leaving Home | Open Home, then Contact | Move the existing DocumentTitle wrapper to App so the title persists across routes, without adding a DOM wrapper. |
| Dependency pruning can omit a required build peer | Install from the pruned lockfile without pre-existing node_modules | Declare the already-used Webpack 4.47.0 peer explicitly. The missing RequestShortener dependency now resolves. An isolated npm ci, regression run, production build and development compile pass. |

Twenty-one unused direct dependencies were removed, including the unused native Sass compiler and replaced EmailJS SDK. The lockfile loses 365 package entries and adds none; every retained resolved version matches the pre-change lockfile. Pure HTML wrapper components and import naming/order were cleaned up, and existing formatting failures were resolved. These changes do not replace React, Material UI, Ant Design or the compiler.

## Test coverage and failure scenarios

The component cases run in [site-regression.js](site-regression.js). Browser fixtures are served by [preload-fixture-server.js](preload-fixture-server.js).

| Area | Cases exercised | Result and boundary |
| --- | --- | --- |
| Initial site assets | Script-first and stylesheet-first loading, cached styles, slow loading, stylesheet/main/common failures, early errors, empty mount, repeated events | Pass. Controls remain unavailable until startup finishes, recovery remains available, and preloading starts once. |
| Dropdown dismissal | 80 keyboard dismissals, 80 outside-click dismissals, 40 mouse selections | Pass. Mouse dismissal clears restored focus; keyboard dismissal retains focus. |
| Dropdown edge cases | Assistive activation, Enter, right-click, selecting the same value, focus handoff, rapid reopening, disabled fields, unmounting, reduced motion | Pass. No orphaned menu remains after unmount. |
| Routes and motion | Rapid route changes, history/query changes, persistent section navigation, detached reveal targets, missing observer API, reduced motion | Pass. These are component tests; they do not replace a browser-engine compatibility matrix. |
| Homepage pointer effects | 240 pointer movements, geometry caching, scroll/resize cancellation, pointer cancellation, changed motion preference, listener cleanup | Pass. |
| FAQ, publications and team | Rapid accordion changes, repeated clicks, keyboard focus, publication links, portrait failures and fallback initials | Pass. External destinations and third-party image availability remain external dependencies. |
| Calculator URL selection | All 10 BrainAGE configurations, incomplete selections, malformed selections, normative measure and sex changes | Pass. No calculation is started for an incomplete selection. |
| Calculator cache and retries | Repeated cross-family returns, frame ordering, pending limits, stale events, expiry, guarded reload, hidden completion, offline and overdue status | Pass with controlled timers and local calculator fixtures. Hosted scientific calculations are outside this test. |
| Preload scheduler | Exact 16-app catalogue, 120 completion/failure/stall simulations, 128 variant visits, priority selection, stale retries | Pass. Concurrency, debounce, cache lifetimes and iframe identity were not changed by this audit. |
| Chart routing and assets | 300 plot configurations, all 600 source chart/image assets, invalid regions and paths | Pass. |
| Chart errors | Fetch timeout, 20 failed retries, double retry, bad compressed data, drawing rejection, invalid paths, missing abort API and malformed specifications | Pass, including a renderer that never settles, retry isolation and late completion. |
| Contact delivery behavior | Invalid email, required fields, consent, duplicate submit, rejected delivery, successful reset, timer cleanup, transport timeout/abort and late success | Pass with the contact transport mocked. Native multipart success and a real 30 second XHR timeout also pass against the local fixture. No real email was sent. |
| Production chart recovery | Return HTTP 503 for a chart payload once, then allow it | Browser pass. Retry renders the chart and clears busy state. |
| Production lazy-page recovery | Return HTTP 503 for `tutorial-volume.js` once, then allow it | Browser pass. Failure exposes Retry immediately; it opens the tutorial in place. Healthy navigation downloads each of the five chunks once; returning to the first tutorial adds no request. |

To reproduce the browser asset failures locally:

```sh
npm run build
PRELOAD_FIXTURE_MODE=asset-failure PRELOAD_FIXTURE_PORT=8124 node tests/preload-fixture-server.js
```

The first request to `/tutorial-volume.js` and `/curves/sv/femaleCentile/1.json.gz` receives a synthetic 503. Later requests succeed. Restart the fixture server to reset the one-time failures. This server and its synthetic calculators are for local testing only.

## Dependency, installation and quality checks

| Check | Result |
| --- | --- |
| Repository version | The audit base was 2b9da132e8cec08e5ae857df4dbbb326e50a67e6, matching origin/main at verification; the website fixes are based on that revision. |
| Clean installation | Plain npm ci passes in an isolated source copy, with install scripts enabled and the committed peer-resolution setting. |
| Production and development | npm run build passes in the workspace and clean copy; the clean development server compiles successfully on a separate port. |
| Functional regression | npm test passes in the workspace and clean copy, including the new recovery cases. |
| Formatting/lint | npm run check passes. There are zero lint errors and 13 advisory warnings, primarily file length plus existing console/entity warnings. |
| Dependency scan | 198 vulnerable package entries: 64 critical, 60 high, 70 moderate, 4 low. The prior scan had 224 entries. These are dependency advisories, not 198 demonstrated public-site exploits. |

## Remaining failure points and verification limits

| Failure point | Evidence and boundary |
| --- | --- |
| Old dependency tree | Unused direct packages were removed, but the legacy UI, testing and build tools retain advisories. A toolchain migration still needs its own compatibility work; forcing audit upgrades would not establish preserved behavior. |
| Deployment cache skew | Failed reference downloads now recover in place, but fixed-name main/common/reference assets are still subject to hosting cache/deployment policy. This change does not implement an atomic, versioned release system. |
| Iframe load is not application readiness | Load may occur despite a remote HTTP error, blocked embedding, authentication or incomplete initialization. The parent retains document-loaded semantics, reload confirmation and direct opening. A validated provider readiness protocol is still required for stronger guarantees. |
| Provider configuration and delivery uncertainty | EmailJS origin restrictions, account quota/templates and embedding/CSP/cookie policies remain external. The local form timeout cannot prove whether a server accepted a message before the connection stalled; text is retained and the user is warned before a manual resend. There is no provider idempotency guarantee. |
| Browser feature compatibility | Fetch, Promise, AbortController, URLSearchParams and modern CSS remain in use. Unsupported abort functionality fails visibly; it is not polyfilled. This pass does not certify Safari, Firefox or actual assistive technology. |
| Legacy test layout | JSDOM 8.5 lacks real layout and CSS custom-property support. Its existing textarea-height warning remains; native browser checks supplement those tests. |
| Unattributed automation exception | One early browser run reported MutationObserver.observe receiving a non-Node, without an application stack. It did not recur with exception tracing through reloads, calculator navigation and unknown-route recovery. The final healthy browser run recorded no errors. No speculative observer change was introduced or claimed as a fix. |

## Stack Overflow findings and primary verification

Stack Overflow reports identify relevant failure patterns. Their suggested fixes must be checked against the installed versions; examples for current React or MUI are not automatically compatible with this project.

| Pattern | Developer report | Primary verification and application |
| --- | --- | --- |
| Restored dropdown focus | [Material UI TextField select retains focus](https://stackoverflow.com/questions/51880973/manually-lose-focus-from-textfield-select-component-material-ui-react) | [Material UI v4 Modal API](https://v4.mui.com/api/modal/) documents focus restoration. The local implementation clears pointer focus after exit while preserving keyboard focus. |
| Backdrop consumes the first outside click | [Switching between open MUI selects](https://stackoverflow.com/questions/76447291/mui-select-component-menu-takes-2-clicks-to-open-when-another-select-components) | Confirmed against the installed v4 Select/Modal source. Generic z-index changes or disabling restoration globally could break modal accessibility; those changes were not applied. |
| Iframe reload and state loss | [Iframe state across tab changes](https://stackoverflow.com/questions/79776625/prevent-iframe-from-reloading-on-component-re-render-in-a-tabbed-next-js-dashb/79776643) | The report concerns a different React stack. Local tests instead verify stable frame keys, insertion order and preserved sessions in this implementation. |
| Unreliable iframe error events | [Detecting failure to load an iframe](https://stackoverflow.com/questions/375710/detect-failure-to-load-contents-of-an-iframe) | [MDN iframe event behavior](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/iframe#error_and_load_event_behavior) explains that error events are suppressed and load can occur despite failure. Synthetic `onError` tests alone cannot verify a hosted calculator. |
| Failed lazy pages and cached failures | [Chunk load path failures](https://stackoverflow.com/questions/53704950/webpack-code-splitting-loading-chunk-failed-error-wrong-file-path) and [lazy imports after connection failure](https://stackoverflow.com/questions/79240774/react-lazy-components-with-poor-internet-connectivity-and-error-boundaries-fail) | [React code splitting](https://legacy.reactjs.org/docs/code-splitting.html#error-boundaries) describes error boundaries; [the Webpack 1.15 runtime](https://github.com/webpack/webpack/blob/v1.15.0/lib/JsonpMainTemplatePlugin.js) establishes this build's older callback behavior. The production failure fixture now verifies in-page retry; both download failures and React.lazy caching have explicit regression coverage. |
| Timers after navigation | [Timer cleanup in event handlers](https://stackoverflow.com/questions/67072320/how-to-cleanup-settimeout-setinterval-in-event-handler-in-react) | [React effect cleanup](https://legacy.reactjs.org/docs/hooks-effect.html#effects-with-cleanup) supports cancellation on unmount. The contact timer regression reproduces the actual local failure. |
| Floating labels intersecting outlines | [Outlined select label cut by border](https://stackoverflow.com/questions/67064682/material-ui-outlined-select-label-is-not-rendering-properly/67066555) | Installed Material UI NotchedOutline and Bootstrap styles establish the conflict. The existing scoped legend reset was retained. |

The bounded contact request follows the [EmailJS send-form contract](https://www.emailjs.com/docs/rest-api/send-form/). [MDN XHR timeout](https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest/timeout) documents native termination and its timeout event. The prior SDK had no configured deadline; the new transport preserves its normal multipart request and response behavior.

The chart guard follows this application's export format. [Plotly's function reference](https://plotly.com/javascript/plotlyjs-function-reference/) permits empty/default specifications, so the application must reject incomplete scientific chart exports itself. [MDN AbortController](https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort) describes fetch/body cancellation; it does not establish cancellation of an unrelated rendering promise.

## Functionality and performance preservation

- All 600 chart payloads and regression images are byte-for-byte unchanged. All other artwork is unchanged.
- Formatting changes stylesheet whitespace and normalizes an equivalent numeric value (1.30 to 1.3). Rebuilding the pre-format source reproduces the original stylesheet hash. Parsing both compiled stylesheets confirms equivalent ordered rules, selectors, declarations and value tokens; no style rule was added, removed or reordered by cleanup.
- Main JavaScript is approximately 706 KB, essentially unchanged. Main/common JavaScript plus CSS grows by approximately 0.2 percent under gzip (about 0.5 KB). This is an asset-size comparison, not a field latency benchmark.
- Healthy browser navigation requests index.js, common.js and index.css once, each of the five reference chunks once, and no additional tutorial download on a cached revisit. No new production startup request or runtime dependency was added.
- The fixture confirms one request for successful contact submission and one for a timed-out submission; neither is automatically resent.
- Calculator URLs, scientific chart data, preload concurrency, priority, debounce, cache lifetimes and reload confirmation are unchanged. A browser-entered calculator draft survives switching model families and returning to the cached session. The fixture reaches the same bounded peak of four outstanding calculator document requests.
- The production dropdown still dismisses pointer focus after one selection and retains the 11 px label notch; the regression suite repeats keyboard, pointer, reduced-motion and focus-handoff cases.

The local fixture now rewrites EmailJS as well as calculator origins to local mocks. Modes contact-timeout and contact-failure exercise delivery recovery without transmitting a message. All fixture changes remain test-only. The audit did not run real calculator computations or send real email. Publication is handled separately.
