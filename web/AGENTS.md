# Frontend Guide (`web/`)

- **Stack:** React 19, TypeScript, Vite/Rsbuild, Tailwind CSS 4, Base UI, TanStack Router & Query, Zustand, `i18next`.
- **i18n:** Keep user-facing text working in both Arabic (`ar`) and English (`en`). Use `useTranslation()` (`t(...)`) or `isAr` checks when adding custom bilingual labels, and add new keys to `web/src/i18n/locales/ar.json` and `en.json`.
- **Commands (from `web/`):**
  - `bun install` (or `npm install`)
  - `bun run dev` (or `npm run dev`)
  - `bun run build` (or `npm run build`)
