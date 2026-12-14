@AGENTS.md

# CLAUDE.md

Guidance for working in this repository (the **web frontend** of **Proteu**, formerly "Squish").

## What this is

Proteu is a media toolkit: everything you do with a video (convert, compress, crop, resize), and images later. Compression is the first tool shipped. Users upload via S3 presigned URLs, workers (`../worker/`) run ffmpeg, and the result is downloaded back via presigned URLs. This package is the Next.js frontend; `../backend/` is the NestJS control-plane API (auth, presigned URLs, compression lifecycle in Postgres).

## Tech stack

- **Framework:** Next.js 16.2 (App Router, React 19, React Compiler enabled)
- **Styling:** Tailwind CSS 4 + shadcn components (`components/ui/`), theme already configured in `app/globals.css`
- **Primitives:** @base-ui/react, class-variance-authority, lucide-react icons

## Design source of truth

**`docs/design-system.md`** (pt-BR) is the visual source of truth for the redesign. Read it before touching UI. It replaces the old purple design (Claude Design project "Compressor de vídeo web", Bricolage/Jakarta/JetBrains, rotated badges, confetti); ignore that direction everywhere.

- Reference screens: Doop canvas `hLcPE-LTNr` (pages "Proteu — Desktop", "Proteu — Mobile", "Proteu — Escuro", "Proteu — Marca & Social"). Frame IDs are listed in the doc.
- Look: monochrome zinc/ink, one yellow `signal` accent, Geist + Geist Mono, squircle corners, light and dark from the same tokens.
- App frame: shadcn's Sidebar (`components/ui/sidebar.tsx`, `variant="inset"`), assembled in `components/app-shell/` (design-system §6.1). Use shadcn components through the shadcn MCP before writing UI by hand, and never add them with `--overwrite` (`components/ui/` is customized). The sidebar wraps the app screens in the `app/(app)/` route group; below `lg` it opens as a right-side drawer from the mobile header. Sign-in screens (`app/(auth)/`) only get `AuthHeader`. There is no site header or footer. Page columns split on `AppMain`'s container width (`@4xl:`), not the viewport.
- Logo "Gota": the `Logo`/`LogoMark` code is in section 1 of the doc and replaces `components/logo.tsx` and `public/logo/*.svg` (old Squish marks).
- Brand files already wired: `app/favicon.ico`, `app/icon.svg`, `app/icon1.png` (192px, solid background, for search results), `app/apple-icon.png`, `app/opengraph-image.png`, `app/twitter-image.png`, `app/manifest.ts`, `public/icons/`. Brand kit for social in `docs/brand/`.
- Compressing screen: "Enviando" shows the real upload %; "Comprimindo" shows the **real compression %** from the SSE `progress` field (yellow striped bar + big mono number), and falls back to the indeterminate bar while `progress` is `null`. Cancel only during upload.
- UI copy is in **Portuguese**. Product voice: "comprimir", "dar outra forma". Never "espremer"/"squish", never "Grátis · rápido · sem marca d'água".
- **Retention:** compressed files are deleted after **1 day** (API cron marks rows `EXPIRED` and removes S3 objects — `backend/src/modules/cleanup/cleanup.service.ts`). The UI surfaces this ("Disponível por 24h", "Expirado" rows).

## API (backend contract)

Base: NestJS API in `../backend` (Swagger at its root). Auth via better-auth session cookies (`/api/auth/*` routes handled by better-auth). Endpoints:

- `POST /compressor` — create compression (`PENDING_UPLOAD`), returns presigned S3 upload URL. Client then PUTs the file to S3.
- `POST /compressor/confirm-upload` — after upload, transitions the row to `QUEUED`.
- `GET /compressor` — list the user's compressions.
- `SSE /compressor/:id/stream` — status stream; emits on each change, closes at `COMPLETED`/`FAILED`. Each event is `{ status, progress, compression }`: `progress` is an integer 0–100 while `PROCESSING` (`null` until the worker reports one, always `null` in other statuses); `compression` is the full row only on the final event.
- `POST /compressor/download` — presigned S3 download URL for a `COMPLETED` compression.

Status lifecycle: `PENDING_UPLOAD → QUEUED → PROCESSING → COMPLETED | FAILED`, plus `EXPIRED` set by the cleanup crons (stale uploads/failures after 5 min; completed files after 1 day). File sizes are BigInt (serialized as strings); compression ratio is derived (`outputSize / sourceSize`), never stored. Note: `POST /compressor/download` returns the presigned URL as plain text, not JSON.

## Commands

```bash
npm run dev     # dev server
npm run build   # production build
npm run lint    # eslint
```

## Language

Code, comments, commits, and CI are written in English. Docs under `docs/` and module-level `README.md` files are in Portuguese. UI copy (user-facing strings) is in Portuguese.

## GitHub

- Issues and pull requests are managed on GitHub via the `gh` CLI.
- Open the PR against `main` (see Git workflow); PRs are reviewed before merge.
- PR titles/descriptions follow Conventional Commits (see below).

## Git workflow

- Branch off `main`: `git fetch && git switch -c <type>/<short-name> origin/main` (`feat`, `fix`, `refactor`, `chore`, `docs`…). There is no `develop` branch.
- When the work is finished, open **one** PR straight to `main`. Merging it is the release: `main` is what deploys: Railway (service `proteu-frontend`, environment `production`) behind Cloudflare, which also redirects `www` to the apex. There is no CI on PRs: run `npm run lint` and `npm run build` before opening one.
- Branch names, commit messages, and PR titles/descriptions are written in English, following [Conventional Commits](https://www.conventionalcommits.org/) (e.g. `feat:`, `fix:`, `refactor:`, `chore:`).
