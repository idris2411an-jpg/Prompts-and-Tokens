# Setup - Liquid Glass Edition (v1.1.0)

## 1. Requirements

- Node.js 22.16+ on the 22.x or 24.x release line. Node 22.16.0 was tested. Other versions are not verified for this release.
- A current desktop browser and an extracted project folder.
- Optional: VS Code. Internet is not required for running the packaged standalone edition.

Install Node from https://nodejs.org/ if needed. Open a new terminal and run `node --version`.

## 2. Back up an existing P%T installation first

If you already have prompts, favorites or history in the original version, open that original application, go to Settings, and choose Export all user data. Save the resulting JSON file somewhere safe. Stop the original server with Ctrl+C. Keep your original directory and database as a backup. Extract this new archive into a different folder; do not delete or overwrite your original database.

## 3. Start the new edition

Open the folder containing both `package.json` and `standalone` in VS Code (File > Open Folder). The ZIP has project files directly at its root; extract into a new named folder, then open that folder.

Windows PowerShell:

```powershell
Test-Path .\standalone\server.mjs
node standalone/server.mjs
```

The first command should return `True`. If it returns `False`, navigate to the folder containing package.json first. You can also use `npm.cmd run standalone`.

macOS/Linux:

```sh
ls standalone/server.mjs
node standalone/server.mjs
```

Open http://127.0.0.1:3210 in a browser. Keep the terminal running. A fresh SQLite database is created at `standalone/pt.db`. There is no database setup, `npm install`, `.env` file, payment or API key required for standalone use. Stop with Ctrl+C.

If importing old data, go to Settings > Export & import, select your backup JSON, choose Merge by record ID, and import. The existing archive does not ship any user database. Older saved prompts and historical counts remain unchanged until you edit or re-evaluate them. Large imports have a 2 MB limit; do not delete the original backup.

## 4. Using local generation and the new theme

- In Prompt Generator select Auto-detect / Custom and enter `create me a resume`. Generate. The output will use the resume-writing profile, correct the objective and include career-specific requirements.
- Enter `bulid a webiste`, then click Check wording. Review the corrected input and displayed changes before generating. No history is stored by wording check alone.
- Choose an explicit category to guide generation when automatic matching is wrong. Quick and Token-efficient styles reduce scaffolding; Detailed and Advanced include additional workflow guidance.
- Toggle the sun/moon button, or Settings > Theme, between Liquid Glass Dark and Liquid Glass Light. Preferences persist locally.
- In Token Guide explore segments, inspect counts and run local cleanup. Approximate chunks are not model token IDs. The Cost calculator uses bundled hypothetical reference rates, not actual charges. The app never sends prompts to an AI provider.

## 5. Optional exact token counting (not an API)

The no-install edition uses an improved illustrative estimator. If you want exact plain-text token counts for supported encodings, the existing adapter can load the optional `js-tiktoken` library. This requires downloading the package once through npm, not an API key. The package was unavailable in the testing environment, so the actual library integration has not been executed in this release.

From the project root, while the server is stopped, with npm registry access:

```powershell
npm.cmd install --prefix standalone --no-save --package-lock=false js-tiktoken@1.0.21
```

On macOS/Linux substitute `npm` for `npm.cmd`. Restart the server. Settings > Runtime & tokenization should indicate whether a supported tokenizer is available. Select a model mapped to `o200k_base` (the bundled GPT-4.1 reference entries) to check for the Exact supported encoding badge. Unmapped models always remain approximate. Exact counts refer to text encoding, not API request overhead. If installation fails, the normal no-install fallback remains usable; do not alter pricing or model configuration to force exact labels.

## 6. Optional Next.js / Prisma source

The alternative Next.js App Router shell and Prisma adapter are retained from the original project. They use the same local-only service and UI. This dependency-bound path was not installed or built in the authoring environment; use standalone for the verified release. If you have registry access and wish to develop it:

```sh
npm install
npm run setup
npm run dev
```

Visit http://127.0.0.1:3000. Setup creates optional `.env` from the local-only example and initializes Prisma. Its SQLite database is separate; migrate data via JSON export/import. `npm install` generates the root lockfile; do not use `npm ci` until one exists. Full `npm run typecheck`, `npm run lint`, `npm run build` and `npm run start` need successful dependency installation and local verification.

## 7. Rebuild after changing source

The archive contains compiled server code, so no rebuild is needed merely to run it. For domain/server edits, install compatible TypeScript and Node types (or the main development dependencies), then run:

```sh
npm run build:standalone
npm test
node standalone/server.mjs
```

The rebuild script also synchronizes the browser's approximate counter from the same compiled estimator used by the backend. If using globally installed TypeScript and Node type definitions, set the optional `PT_NODE_TYPE_ROOT` environment variable to the path containing `@types/node`.

## 8. Troubleshooting

| Problem | Solution |
|---|---|
| MODULE_NOT_FOUND for server.mjs | Open the folder containing package.json; verify with Test-Path on Windows. |
| SQLite warning | Node 22's built-in SQLite may emit an experimental warning; a successful server still runs. |
| `npm.ps1` is blocked | Use `npm.cmd` or run `node standalone/server.mjs` directly. |
| Port already in use | Stop the previous P%T terminal. Open only one server at a time. |
| Old theme still showing | Stop the old server, run the new one, refresh your browser; verify v1.1.0 in the sidebar. |
| Approximate token counts | Normal for the no-install version or unsupported model; optional offline tokenizer above. |
| Wrong task profile | Choose an explicit category. Add specific context, requirements and constraints. |
| Spelling underlines | The browser's dictionary may use a different English dialect. Review suggestions; wording check does not guarantee perfect grammar. |
| Live responses disabled | Intentional in this no-API edition. Structural comparison and recommendations remain functional. |

Keep the app bound to loopback. The database is not encrypted, and the app has no multi-user authentication. Export backups regularly and protect them as private files.
