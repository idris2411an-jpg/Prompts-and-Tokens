# Testing - v1.1.0 Liquid Glass variant

The 27 logic tests, JS syntax check and 10 memory-bridge Chromium groups were rerun for this theme-only variant. Screenshots were refreshed. Compilation, native navigation and package-install results below are inherited from the unchanged base release; they were not rerun.

| Check | Observed result |
|---|---|
| Node 22.16.0 standalone runtime | Started, local HTTP and native SQLite exercised |
| Shared TypeScript compilation | Passed with strict runtime config and global Node types |
| Browser JS syntax | Passed |
| `npm test` | 27 passed, 0 failed (16 original, 11 new) |
| Chromium integration (memory bridge) | 10 groups passed, 0 failed, 0 uncaught JS errors |
| All nine pages at 390px | Passed horizontal-overflow checks in memory bridge |
| Native Chromium navigation | Blocked: ERR_BLOCKED_BY_ADMINISTRATOR |
| Optional real js-tiktoken download | Blocked: npm registry DNS error EAI_AGAIN |
| Full Next build, lint and dependency-bound typecheck | Not rerun; registry access unavailable |
| Real external provider calls | None; mock adapter regression tests only |

The browser suite rendered the actual app assets in Chromium and bridged fetch to a real loopback HTTP server and temporary SQLite database. It covers dashboard, generation/alternatives/save/favorite, comparison/rubric/diff/trial guard, token inspection/cost/education/optimization, agent finder, templates/history, theme/persisted settings, spelling check and resume generation, mobile width and uncaught errors. Screenshots use actual rendered app screens with temporary test data; transient toast notifications are hidden during captures. No test data is seeded in the delivered app.

The memory bridge does not verify normal URL navigation, CSP enforcement, browser clipboard permissions, every keyboard interaction or exhaustive accessibility. The native navigation error is recorded in `docs/browser-native-test-results.json`. Current memory results are in `docs/browser-memory-test-results.json`; `docs/core-test-results.txt` contains the current raw test output. `docs/tokenizer-install-attempt.txt` records the blocked package download. Historical dependency-install/build/lint logs from v1.0 remain labeled by filename and are not new verification.

The token tests verify reconstruction, Unicode preservation, honest approximate labels and IDs, browser/server consistency and known heuristic behavior; they do not establish accuracy against a real model vocabulary. The same sample `Hello world!` changes from six illustrative chunks in the old algorithm to three in the new one. The actual optional library was not installed or tested. Exact encoder branch tests use an injected encoder test double. No paid calls or real credentials were used.

## Reproduce

From the extracted project root, with Node 22.16+:

```sh
npm test
node --check public/app.js
node standalone/server.mjs
```

The tests need no installed project dependencies. For a source rebuild, install compatible TypeScript/Node types and run `npm run build:standalone` first. For browser tests, install Python Playwright/Chromium separately, then run `python tests/browser.py` (native) or set `PT_BROWSER_MODE=memory` before running it. Browser tests use a fresh temporary database and port 3212. The optional Next stack needs a successful local npm install and its own build and lint verification.
