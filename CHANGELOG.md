# Changelog

## 1.1.0 - Liquid Glass theme variant

- Visual-only variant: frosted translucent surfaces, cool blue palette, rounded controls, coordinated chart colors and system typography in both modes.
- Local engine, tokenizer, database, and API-free behavior are unchanged.

## 1.1.0 - Noir & Champagne Edition (base release)

- Redesigned all existing screens with coordinated dark and light appearance, serif titles and a refined logo.
- Added automatic task profiles, more targeted prompt instructions, common English spelling/wording corrections, correction explanations and a standalone Check wording action.
- Improved the illustrative token estimator, synchronized browser and backend fallback, preserved Unicode graphemes and code fences during local text cleanup, and removed misleading actual-cost displays from prompt generation.
- Disabled provider activation from environment variables in the normal runtime; retained local comparison, reference cost education, directory matching and original mock adapter tests.
- Retained existing routes, SQLite schema, templates, preferences and user-data backup format; added stateless wording/cleanup routes.
- Added 11 logic regressions and a browser group for the new workflow. Current results: 27 logic tests and 10 memory-bridge browser groups passed.
- The optional exact tokenizer package and full Next.js dependency-bound build remain unverified because npm registry access is unavailable. Native browser navigation is blocked by environment policy. See TESTING.md.
