# AGENTS.md — Developer & AI Agent Guide (`new-api-arabic`)

This repository is a customized, Arabic-first edition of **New API** (originally by QuantumNous, licensed under AGPL-3.0).

## Agent Permissions & Working Agreement

- **Full editing freedom:** Any AI coding assistant (Antigravity, Claude Code, Cursor, Codex, etc.) is explicitly authorized to create, edit, refactor, and delete UI, Go backend, Docker, and documentation files in this repository to fulfill the user's requests.
- **No upstream contributor gates:** Upstream PR/issue templates, multi-database test matrices, and mandatory read-gates have been removed so you can work quickly and directly.
- **Cross-platform (Windows & Linux):** The user develops and runs this project on both **Windows** and **Linux**.
  - On Windows CMD/PowerShell, do NOT use Unix-only inline env syntax like `VAR=value command` or bash-only commands when running local tools; use Docker Compose (`docker compose up -d --build`) or cross-platform `go` / `bun` / `node` commands.
  - Keep `LICENSE`, `NOTICE`, and `THIRD-PARTY-LICENSES.md` intact.

## Custom Features Map (Quick Reference)

### 1. Arabic UI + RTL Support
- `web/src/i18n/locales/ar.json` — Full Arabic translation file (`translation` flat key-value JSON).
- `web/src/i18n/config.ts` — Registers `ar` as default/fallback language (`localStorage` first) and toggles `document.documentElement.dir` (`rtl` for `ar`, `ltr` for English & others).
- `web/src/i18n/languages.ts` — Language selector options (`العربية` + `English` + others).

### 2. Quick Free Providers Hub (Channels Page)
- `web/src/features/channels/components/dialogs/quick-providers-dialog.tsx` — Pre-configured cards for NVIDIA NIM, Groq, Google AI Studio, OpenRouter, Together AI, Cloudflare Workers AI, SiliconFlow, Cerebras, GitHub Models, Mistral AI, Hugging Face, and Cohere, with search, category filters (`images`, `code`, `fast`, `no-card`), direct "Get Key" links, key readiness testing (`Ready` / `Not Ready`), and 1-click connect.
- Wired via `web/src/features/channels/components/channels-provider.tsx`, `channels-dialogs.tsx`, and `channels-primary-buttons.tsx`.

### 3. Playground Image Generation & Auto/Manual Model Selection
- `web/src/features/playground/index.tsx` — Handles image generation mode (`/pg/images/generations`, plus Gemini image-chat models via `/pg/chat/completions`) and auto/manual model selection.
- `web/src/features/playground/components/input/image-gen-panel.tsx` — Image mode toggle, Auto/Manual mode toggle, preset & custom `width × height`, `quality` (`standard` / `hd`), and filtered image model dropdown.
- `web/src/features/playground/lib/auto-model.ts` — `isImageModel`, `filterImageModels`, `pickBestImageModel`, `pickBestChatModel`.
- `web/src/features/playground/api.ts` & `constants.ts` — `generatePlaygroundImage` calling `/pg/images/generations`.

### 4. Backend Image Generation Extensions (Go)
- `controller/playground.go` & `router/relay-router.go` & `relay/constant/relay_mode.go` — Adds `/pg/images/generations` session-authenticated playground endpoint.
- `relay/channel/cloudflare/adaptor.go` & `relay/channel/cloudflare/relay_cloudflare.go` — Implements `RelayModeImagesGenerations` (`cfImageHandler`) for Cloudflare Workers AI image models (requires Cloudflare `Account ID` in channel `API Version`).

## Build & Run Commands

### Run / Rebuild with Docker (Recommended on Windows & Linux)
```bash
docker compose up -d --build
```
Then open `http://localhost:3000`.

### Frontend Development (`web/`)
```bash
cd web
bun install
bun run dev      # Dev server
bun run build    # Production build
```
*(Works with `npm` as well if `bun` is not installed locally.)*

### Backend Build (`Go`)
```bash
go build ./...
```
