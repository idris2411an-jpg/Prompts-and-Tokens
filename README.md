# P%T - Prompts & Tokens

**Version 1.1.0 - Liquid Glass Edition**

Better Prompts. Smarter AI. A private, single-user, local-only prompt engineering workspace. No account, external AI service, API key or API billing is required. The packaged standalone runtime requires Node.js 22.16+ (22.x or 24.x); no dependency installation is needed.

## Start in three steps

1. Extract this archive into a new folder. Open the extracted folder containing `package.json` and `standalone`. The ZIP has no extra inner project folder.
2. In its terminal, run `node standalone/server.mjs` (or `npm run standalone`).
3. Open http://127.0.0.1:3210. Stop with Ctrl+C.

The first start creates `standalone/pt.db` automatically. If you already use P%T, export your old data in Settings before moving to the new version. See [SETUP.md](SETUP.md) for import and backup instructions. Do not overwrite or delete your previous database.

## What's new

- Liquid Glass dark and light modes with translucent panels, frosted navigation, system typography, blue accents and coordinated charts.
- Automatic task matching in Auto-detect / Custom, with specialized resume, correspondence, restaurant website, cover letter and presentation profiles as well as the existing 14 categories. The selected explicit category takes precedence over general detection.
- Conservative common English spelling, capitalization and wording corrections during generation. The new Check wording action previews corrected input and lists changes. Review suggested changes; this is not a comprehensive grammar checker. Mark code and literal names with backticks or quotes.
- A word-aware fallback token estimator that groups ordinary preceding spaces with subsequent text and preserves Unicode graphemes. Exact model token IDs are never invented. Optional js-tiktoken integration remains available for supported encodings if installed separately.
- The normal standalone and optional Next runtime cannot activate a live provider from an environment variable. The provider adapter remains in source for explicit mock-based tests, not a user-facing feature. Live response trials are disabled. The cost calculator remains educational; actual API charges from P%T are zero.
- All nine modules remain: Dashboard, Token Guide, Prompt Generator, Prompt Comparison, AI Agent Finder, Template Library (24 original templates), Saved Prompts, History and Settings. Comparison and recommendations are transparent heuristics, not AI performance predictions. Generated prompts are editable instructions, not executed AI responses.

## Verification

Liquid Glass is a theme-only variant of v1.1.0. All 27 logic tests and 10 browser integration groups were rerun successfully for this variant; the compiled backend and token engine are byte-identical to the base release. Compilation and native navigation limitations below refer to the base release.

The packaged standalone runtime was compiled and tested on Node 22.16.0. The 27 logic tests and 10 Chromium browser integration groups passed. The browser harness renders actual UI assets against the local HTTP/SQLite service through a memory bridge. Native URL navigation was blocked by the environment administrator, so native navigation and browser-specific permissions remain unverified here. All nine mobile pages passed the 390px overflow check. See [TESTING.md](TESTING.md) and the actual screenshots in `docs/screenshots/`.

The optional Next.js/Prisma path remains included but is not dependency-installed or build-verified; npm registry access was blocked. The offline tokenizer package could not be downloaded either. Token estimates for the dependency-free distribution remain approximate. The old model/tool reference catalog is retained for education; its prices and limits were not re-verified during this redesign. Source data and historical records are not silently rewritten.

## Source map

- `src/core`: local rules, language normalization, task profiles, token metrics and evaluation.
- `src/server`: shared validated request dispatcher, token resolver and storage adapters.
- `src/data`: reference catalog, templates and lessons.
- `public`: native DOM/SVG interface, CSS and logo/icon assets.
- `standalone`: compiled shared TypeScript, local Node HTTP server and native SQLite.
- `src/app`, `prisma`: optional Next.js shell and Prisma migration/seed.
- `tests`, `docs`: automated tests, screenshots and release evidence.

This is a local application, not an authenticated public SaaS service. Do not expose its server to the internet. Read [ARCHITECTURE.md](ARCHITECTURE.md) and [TESTING.md](TESTING.md) for technical details.
