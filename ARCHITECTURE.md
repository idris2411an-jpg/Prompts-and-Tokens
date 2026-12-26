# Architecture - v1.1.0

## Runtime paths

```
Browser (public/app.js, app.css, SVG charts)
        | local JSON over loopback HTTP
        v
Shared TypeScript Service
        |
Local rules / profiles / spelling / tokens / scoring
        |
Store interface
   |          |
Native SQLite  Prisma SQLite
(standalone)   (optional Next.js adapter)
```

The no-install standalone runtime uses a native DOM/CSS/SVG UI rather than a full React component implementation. The alternative Next.js/Prisma shell is retained. Its dependencies were unavailable here and its full build remains unverified. The shared service no longer constructs a provider from environment variables. The original provider interface and adapter are retained only for explicit dependency-injection tests. No live model calls occur through either normal entry point.

## Core files

- `src/core/local-language.ts`: curated common-English correction dictionary, conservative wording and capitalization rules; protects recognizable code fences, inline code, quotes, URLs, filenames and underscore identifiers. Unmarked code, proper names, uncommon spelling and non-English grammar still require review. No generative language model is involved.
- `src/core/local-profiles.ts`: task-specific roles, requirements, deliverable formats and safeguards. Auto-detect / Custom uses keyword and phrase patterns; explicit categories retain their behavior. Specialized profiles cover resume, cover letter, email, presentation and restaurant websites. Matching is deterministic, not semantic AI classification.
- `src/core/engine.ts`: validated options, structured generation, alternatives, compact modes, safe local cleanup, transparent structural evaluation and weighted matching. User-supplied requirements and constraints are preserved. Local optimization may still remove meaningful repeated unindented lines; review results.
- `src/core/tokens.ts`: Unicode metrics; word-aware illustrative segmentation, exact-encoder abstraction and reference cost arithmetic. Approximate Latin chunks keep short words together and attach single leading spaces; numeric chunks are up to three digits and other text is segmented by grapheme. This is not a trained tokenizer and does not claim verified model accuracy. `build-standalone.mjs` copies the compiled estimator into the browser UI so server and browser fallback counts agree.
- `src/server/tokenizer.ts`: optional js-tiktoken adapter, exact supported plain-text encodings only. Unsupported mappings remain approximate. No real tokenizer package bundled in this release.
- `src/server/service.ts`: shared request validation, mode, persistence, same-origin/host checks, body/rate limits and versioned export/import. `provider.ts`: retained isolated adapter for mock testing; environment-based activation removed.
- `standalone/sqlite-store.mjs`: transactional native SQLite. `prisma-store.ts`: optional Prisma storage adapter. `src/app/api/[...path]/route.ts`: Next wrapper with route validation.
- `public/app.css`: Liquid Glass Dark / Light theme tokens, refined component shapes and layout, responsive drawer and reduced-motion support. System sans/monospace fallbacks are locally available browser fonts; no font files bundled. `public/app.js`: escaped rendering and existing nine-page interface, wording check and local-only feedback.

## Local API routes

| Route | Operation |
|---|---|
| GET `/api/health`, `/api/state` | Runtime health and workspace state |
| POST `/api/tokens` | Text metrics and segments |
| POST `/api/polish` | Wording correction preview, no saved history |
| POST `/api/cleanup` | Local duplicate-line cleanup, no saved history |
| POST `/api/generate`, `/api/transform` | Local prompt generation/refinement |
| POST `/api/prompts` | Save or update prompt |
| PATCH/DELETE `/api/prompts/:id` | Favorite or delete |
| POST `/api/compare`, `/api/merge` | Structural evaluation, local merge |
| POST `/api/recommend` | Weighted directory matching |
| POST `/api/run/quote`, `/api/run` | Live model trial unavailable in normal runtime |
| PUT `/api/settings` | Preferences |
| GET `/api/export`, POST `/api/import` | Validated JSON backup and restore |
| DELETE `/api/data` | Exact-confirmation reset |

## Storage and security

The original discriminated document schema and migration are unchanged: prompt, comparison, event and settings kinds with timestamps. Dashboard counts reflect local events. Historical records are not automatically re-tokenized; edits and new operations use current algorithms. Comparison reports recompute structural scores from source text. Disabling history omits new generated text/comparisons but leaves aggregate activity; export contains private text. No test database or real credentials are included in the archive. Local HTTP uses loopback host/origin validation, prepared statements, transactional writes, escaped output, rate/body limits and restrictive static headers. The app is single-user and has no multi-user authentication or encryption at rest; do not expose it publicly.

## Limitations and design decisions

Rule-based generation cannot reproduce general-purpose LLM language understanding or translation. Profiles specify output language rather than translating generated English scaffolds. Typo matching does not guarantee perfect grammar. Structural scores and weighted recommendations are not measured AI quality. The retained reference catalog was not re-verified during the redesign; pricing is hypothetical, unknown rates remain unknown, and actual P%T API charges are zero. Tool website links can open external sites when the user clicks them; prompt processing itself stays local. Native browser URL navigation, real optional tokenizer package, Next build and full lint/typecheck were unavailable here. See TESTING.md for observed results and test scope.
