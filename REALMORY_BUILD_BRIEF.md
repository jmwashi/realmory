# Realmory Product And Build Brief

## Summary

Realmory is a production-grade web SaaS for tabletop RPG campaign memory, session prep, live DM operations, player-facing reveals, and installable adventure content. It is not a migration of the existing Electron app; the old app is concept inspiration only.

Working title: **Realmory**. Meaning: realm + memory. Treat as a working name pending trademark/domain checks.

Core wedge: **serious home DMs running long campaigns**. Players use the product for free through campaign portals. The business is DM SaaS plus paid official/curated content packs.

## Product Positioning

Realmory is a DM operating system, not "Notion for D&D."

It should help DMs:

- Build a linked campaign knowledge base.
- Prep sessions with scenes, references, notes, encounters, and dice tools.
- Run sessions with a focused cockpit.
- Reveal selected information to players without exposing private DM canon.
- Install reusable adventure modules, locations, NPCs, items, handouts, and full campaign templates.
- Eventually use opt-in AI/OCR to generate or ingest campaign-aware material.

System posture: **system-agnostic core**. Avoid depending on official D&D IP. Support configurable "system packs" for fields, terminology, stat blocks, dice notation, and session tooling.

Public-goods posture: normal SaaS business, but with open documented export/content-pack formats, creator-friendly economics, portability, and possible community grants/bounties later. No crypto required.

## Business Model

Launch monetization:

- Free DM tier: useful but capped.
- Pro DM subscription: upgrade for running real tables.
- Free player accounts.
- Paid official/curated adventure packs.
- Future creator marketplace with revenue share.

Free DM tier should include:

- One active campaign.
- Basic knowledge graph.
- Basic session prep.
- Exports.
- Sample/free packs.
- Limited players/storage/assets.

Pro should unlock:

- Multiple active campaigns.
- Full player portal and reveal controls.
- Live session cockpit features.
- Larger storage/assets.
- Version history/backups.
- Pack authoring/import management.
- Advanced custom fields/templates.

AI later:

- Do not build AI in the first implementation.
- Architect for opt-in context selection soon.
- Future monetization: included credits + paid top-ups + optional BYO provider key.

Store strategy:

- V1 supports content-pack install/export/import foundations.
- Launch store should be official + curated packs, not open marketplace.
- Future marketplace can add creator onboarding, moderation, payouts, ratings, refunds, and revenue share.
- Paid packs can be purchased by free users.

## Core Functionality

Initial DM core loop:

- Sign up/sign in.
- Create campaign.
- Choose or configure system pack.
- Create linked entries: characters, locations, factions, items, lore, documents, notes, rules, sessions, scenes.
- Use wiki-style links and search across campaign knowledge.
- Prep a session with scenes, references, scratchpad, handouts, and combat/initiative support.
- Reveal selected entity fields/blocks to players.
- Invite players to a free campaign portal.
- Import/install content packs into a campaign.
- Export campaign or pack data in documented portable formats.

Visibility model:

- Entity-level and field/block-level visibility.
- DM notes are always private.
- V1 can reveal to "players/party" as a group.
- Schema should leave room for per-player secrets and reveal history.

Content packs:

- Support full adventure modules from the start: campaigns, arcs, scenes, NPCs, places, items, documents, roll tables, handouts, assets, and install mappings.
- Packs are versioned releases.
- Installing a pack copies/adapts content into a campaign rather than creating fragile live dependencies.
- Every pack has license/source/provenance metadata.
- Strict IP safety from the beginning: ownership terms, reporting/takedown path, no unauthorized copyrighted rules text.

## Technical Architecture

Use a **TypeScript full-stack monorepo**.

Repository shape:

- `apps/web`: Next.js App Router web app.
- `apps/worker`: Node/TypeScript background worker for future email, imports, exports, OCR, AI jobs, and pack processing.
- `packages/db`: PostgreSQL schema, migrations, seed scripts, database client.
- `packages/domain`: core business logic and permission checks.
- `packages/auth`: app-owned auth integration.
- `packages/ui`: shared design system and app components.
- `packages/content-pack`: pack schema, validation, import/export helpers.
- `packages/config`: shared lint, TypeScript, formatting, env validation.

Recommended stack:

- Runtime/language: TypeScript, Node.js.
- Package manager/build: pnpm workspaces + Turborepo.
- Frontend: Next.js App Router, React, server components where appropriate.
- Styling: Tailwind CSS v4, CSS variables, Radix/shadcn-style primitives, lucide icons.
- Database: PostgreSQL, initially managed.
- ORM: Prisma with migrations.
- Validation: Zod.
- Auth: app-owned auth backed by Postgres, preferably Better Auth or equivalent current TypeScript auth library.
- Payments: Stripe Billing for subscriptions and pack purchases; Stripe Connect only when creator payouts launch.
- Storage: S3-compatible object storage, preferably Cloudflare R2.
- Email: Resend or equivalent.
- Jobs/queues: worker app plus managed queue/Redis when needed.
- Observability: Sentry for errors, PostHog/Plausible for product analytics.
- Deployment: managed pragmatic path, such as Vercel for web, managed Postgres, R2, Resend, Stripe, and a lightweight worker host.

External pricing references checked May 6, 2026: Vercel, Neon, Cloudflare R2, Resend, Stripe.

## Data Model Principles

Use multi-tenant ownership from day one:

- User.
- Account/session/auth records.
- Workspace or organization.
- Campaign.
- Campaign member with role: owner, co-DM, player.
- Entity.
- Entity type/template.
- Entity field/block.
- Link/relationship.
- Session.
- Scene.
- Reveal/visibility rule.
- Asset.
- Content pack.
- Pack release.
- Pack install.
- Purchase/subscription entitlement.

Entity model:

- Built-in core types plus custom fields.
- Avoid fully custom Notion-style database building in v1.
- Preserve enough flexibility for system packs and marketplace content.

Search/linking:

- Start with deterministic wiki links, aliases, exact/fuzzy search, backlinks, and unresolved-link handling.
- Add auto-link suggestions later.
- Design searchable text extraction so AI/embeddings can be added without reshaping the domain.

## Quality Standards

This must be a senior production repository, not a vibe-coded prototype.

Standards:

- Strict TypeScript.
- Clear domain boundaries.
- No business logic buried in React components.
- Database migrations reviewed as first-class code.
- Permission checks centralized and tested.
- Zod validation at input/import boundaries.
- Accessible UI primitives.
- CI from the first commit.
- Unit tests for domain logic.
- Integration tests for permissions/import/export.
- Playwright tests for core flows.
- Seed data for local development.
- Environment variable validation.
- No current Electron data migration.

## Current Repository State

Updated May 6, 2026 after the UI/auth buildout session on `core/data-auth`.

Current branch:

- `core/data-auth`

Committed scaffold/base history:

- `10efdf4` - `Initialize monorepo scaffolding`
- `d970a27` - `Treat Next env declarations as generated`
- `7298e8c` - `Update build brief handoff`

Important local-only files and artifacts:

- `PLAN.md` is intentionally ignored by Git. It can be used as local working guidance, but it should not be committed.
- `.tools/` is ignored and currently contains a portable Node.js `v22.22.2` runtime used by this Codex shell because the inherited PATH did not expose Node/pnpm.
- `packages/db/src/generated/` is ignored Prisma generated client output.
- `apps/web/next-env.d.ts`, `node_modules`, `.next`, `.turbo`, and `*.tsbuildinfo` are ignored/generated.

Scaffold now in place:

- pnpm 10 workspace monorepo with Turborepo.
- `apps/web` Next.js App Router app using React and Tailwind CSS v4.
- `apps/worker` Node/TypeScript worker shell.
- `packages/config` with shared TypeScript config and Zod environment validation.
- `packages/domain` with campaign role mapping, permission helpers, input schemas, and unit tests.
- `packages/auth` with framework-neutral Better Auth factory/helpers.
- `packages/db` with Prisma/Postgres schema, migrations, generated client boundary, seed script, and repository helpers.
- `packages/ui` shared UI package with an initial button primitive.
- `packages/content-pack` with an initial Zod manifest schema and validation test.
- Root ESLint flat config, Prettier config, strict TypeScript config, `.editorconfig`, `.env.example`, `.npmrc`, `pnpm-lock.yaml`, and GitHub Actions CI.
- `REALMORY_BUILD_BRIEF.md` is now the tracked project source of truth for future chat handoff.

Core data/auth work committed in `ad591ab`:

- Prisma 7/PostgreSQL schema, SQL migration, seed script, singleton client, and workspace/campaign repository helpers in `packages/db`.
- Docker Compose local Postgres service matching `.env.example`.
- Better Auth email/password with env-gated Google and Discord OAuth provider metadata.
- Config validation for `DATABASE_URL`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`, and complete optional OAuth credential pairs.
- Realmory-owned `Workspace`, `WorkspaceMember`, `Campaign`, and `CampaignMember` models, separate from Better Auth-owned user/session/account/verification models.
- DB enum roles `OWNER`, `CO_DM`, and `PLAYER`, mapped at domain boundaries to `owner`, `co-dm`, and `player`.
- First real app loop in `apps/web`: `/api/auth/[...all]`, `/sign-in`, `/sign-up`, `/app`, and `/campaigns/[campaignId]`.
- Protected routes and server actions validate the server session before workspace/campaign access.
- GitHub Actions updated with a Postgres service, Prisma generate/deploy steps, then lint, typecheck, test, and build.
- Minimal Playwright smoke spec for email/password sign-up and first campaign creation.

Verified commands:

- `pnpm format`
- `pnpm install --frozen-lockfile`
- `pnpm run ci`
- `pnpm --filter @realmory/web exec playwright test --list`
- The CI script now runs `pnpm db:generate && pnpm lint && pnpm typecheck && pnpm test && pnpm build`.
- Production build passed for `@realmory/web` with Next.js 16.2.4.

Verification caveats:

- DB integration tests are present but skipped locally when `DATABASE_URL` is absent.
- PostgreSQL is now running locally (native Windows install, not Docker). Migrations and seed have been applied successfully.
- Playwright browser smoke has been listed but not yet run against the live local database.
- Git commands may show a warning about `C:\Users\jmwas/.config/git/ignore` permission being denied; this has not blocked repository work.

Local development notes:

- If this shell cannot find Node/pnpm, prepend `.tools/node-v22.22.2-win-x64` to PATH before running quality commands.
- OAuth provider env vars are optional complete pairs: `GOOGLE_CLIENT_ID`/`GOOGLE_CLIENT_SECRET` and `DISCORD_CLIENT_ID`/`DISCORD_CLIENT_SECRET`.

Local environment setup (verified May 6, 2026):

- Hardware virtualization is not enabled on the dev machine, so Docker Desktop cannot run. PostgreSQL is installed natively on Windows via `winget install PostgreSQL.PostgreSQL.16` instead of the Docker Compose service.
- PostgreSQL 16 runs as a Windows service on port `5432` with superuser `postgres` / password `postgres`.
- The `realmory` database user and database were created manually: `CREATE USER realmory WITH PASSWORD 'realmory' CREATEDB; CREATE DATABASE realmory OWNER realmory;`. The `CREATEDB` grant is required for Prisma's shadow database during `prisma migrate dev`.
- pnpm is enabled via Corepack: `corepack enable && corepack prepare pnpm@10.33.3 --activate`.
- `.env.local` lives at the repo root and is copied to `apps/web/.env.local` because Next.js only loads `.env.local` from its own app directory, not the monorepo root. Both files have the same content.
- The seed script (`packages/db/prisma/seed.ts`) uses `.then()/.catch()` instead of top-level `await` for tsx CJS compatibility.
- The seed script requires `DATABASE_URL` to be set explicitly when run outside Next.js: `DATABASE_URL="postgresql://realmory:realmory@localhost:5432/realmory" pnpm db:seed`.

Local dev quickstart (without Docker):

```bash
pnpm install
# PostgreSQL should already be running as a Windows service
pnpm db:generate
pnpm db:migrate          # or: pnpm --filter @realmory/db exec prisma migrate deploy
DATABASE_URL="postgresql://realmory:realmory@localhost:5432/realmory" pnpm db:seed
pnpm dev                 # http://localhost:3000
```

UI/auth buildout committed in `a94a027`:

- Dark+warm theme system with light/dark toggle (dark default). CSS variables defined in `:root`/`[data-theme="dark"]` and `[data-theme="light"]` blocks in `globals.css`. Theme preference persisted via `localStorage("realmory-theme")`. Inline `<script>` in root layout prevents flash of wrong theme.
- Evocative RPG-appropriate copy replaces corporate SaaS language across all pages. Auth forms: "Welcome back, Game Master" / "Claim your table." Landing: "Your table, remembered." Dashboard: "Begin a new campaign." Campaign detail: "This is your campaign's command table."
- Sign-out + user menu: `UserMenu` client component with avatar initials, dropdown with Settings link and sign-out. Sign-out calls Better Auth client `signOut()`. Close on outside click and Escape key.
- Shared `AppTopbar` server component replaces duplicated topbar markup. Renders brand, nav items, `ThemeToggle`, and `UserMenu`. Used by dashboard, campaign detail, and settings pages.
- Settings/profile page at `/app/settings`: display name update via `authClient.updateUser()`, password change via `authClient.changePassword()`, email shown read-only. Status feedback (saving/saved/error).
- Campaign dashboard polish: role badges (owner/co-dm/player with color-coded amber/plum/teal), system key, workspace name, relative time on campaign cards. Empty state when no campaigns exist.
- Landing page redesign: atmospheric hero ("Your table, remembered"), feature signal cards (Session Prep, Private Canon, Player Reveals), sidebar panels (What you get, A world that grows). Simplified nav with sign-in/sign-up CTAs.
- Campaign detail page: signal cards with tone colors (Session Prep, Access & Roles, System Foundation), "Coming soon" sidebar replacing "Next branch" with evocative entity/graph descriptions.

Files created in `a94a027`:

- `apps/web/src/lib/auth-client.ts` — Better Auth client for signOut/updateUser/changePassword.
- `apps/web/src/app/app/theme-toggle.tsx` — Client component for dark/light toggle with localStorage.
- `apps/web/src/app/app/user-menu.tsx` — Client component for avatar dropdown with settings + sign out.
- `apps/web/src/app/app/app-topbar.tsx` — Server component for shared topbar across protected pages.
- `apps/web/src/app/app/settings/page.tsx` — Server component settings page shell.
- `apps/web/src/app/app/settings/settings-form.tsx` — Client component for profile/password forms.

Files modified in `a94a027`:

- `apps/web/src/app/globals.css` — Full dark/light theme variable system, new CSS classes for user menu, theme toggle, settings, empty state, role badges, campaign card meta.
- `apps/web/src/app/layout.tsx` — Dark color scheme, updated metadata, inline theme initialization script with `suppressHydrationWarning`.
- `apps/web/src/app/(auth)/auth-form.tsx` — Copy overhaul (evocative RPG tone).
- `apps/web/src/app/page.tsx` — Full landing page content rewrite.
- `apps/web/src/app/app/page.tsx` — AppTopbar integration, campaign cards with role badges, empty state, copy overhaul.
- `apps/web/src/app/campaigns/[campaignId]/page.tsx` — AppTopbar integration, signal card tones, copy overhaul.
- `packages/db/prisma/seed.ts` — Top-level await replaced with `.then()/.catch()` for tsx CJS compatibility.

Verified: `pnpm lint`, `pnpm typecheck`, and `pnpm build` all pass clean after `a94a027`.

Landing page polish (uncommitted, May 6, 2026):

- Added `framer-motion` (^12.38.0) and `lucide-react` (^1.14.0) dependencies.
- Cinzel display font loaded via `next/font/google` with CSS variable `--font-display`, applied to `<html>` element.
- New `apps/web/src/app/landing-motion.tsx` — Client-side Framer Motion wrappers: `FadeIn`, `FadeInSection`, `StaggerChildren`, `StaggerItem`. Scroll-triggered entrance animations with `whileInView`, stagger delays, and `viewport: { once: true }`.
- Landing page restructured from sidebar layout to full-width stacked sections: hero, signal cards, features list, world-building grid.
- Lucide icons added to signal cards (`BookOpen`, `EyeOff`, `Map`), feature rows (`Brain`, `Layers`, `Lock`), and world-building cells (`Clock`, `MapPin`, `BookMarked`, `Archive`).
- New CSS: hero glow effect (dual radial gradients with blur), dot-grid background pattern, `landing-hero`/`landing-signals`/`landing-section` section styles, `signal-card` with icon badges, `feature-row` with icon column, `world-cell` grid items, responsive breakpoints.
- New theme variables: `--hero-glow-1`, `--hero-glow-2`, `--section-divider`, `--dot-grid-color` in both dark and light themes.
- `StaggerItem` renders `<motion.article>` with `data-tone` attribute for existing tone-based color styling.

Web app routes after buildout:

- `/ ` — Public landing page (static).
- `/sign-in` — Auth sign-in (dynamic).
- `/sign-up` — Auth sign-up (dynamic).
- `/app` — Campaign dashboard (dynamic, protected).
- `/app/settings` — Profile and password settings (dynamic, protected).
- `/campaigns/[campaignId]` — Campaign detail (dynamic, protected, membership-gated).
- `/api/auth/[...all]` — Better Auth catch-all API.

Next branch to start:

- `core/entities-graph`

Recommended next work:

- Commit the current uncommitted landing page polish (motion, icons, display font).
- Run the Playwright smoke against the live local Postgres.
- Start `core/entities-graph`: add entity model, entity types/templates, fields/blocks, aliases/tags, deterministic wiki links, backlinks, unresolved-link handling, search repository APIs, and permission-aware server routes/actions.
- Keep visibility/reveal, session cockpit, content packs, commerce, and AI out of the next branch except where small schema placeholders are required.

## Branch And Commit Plan

Build in logical branches and commits:

1. `init/scaffolding`
   - Create monorepo, tooling, CI, formatting, linting, typecheck, env validation.

2. `core/data-auth`
   - Add Postgres schema, Prisma migrations, app-owned auth, workspaces, campaigns, memberships.

3. `core/entities-graph`
   - Add entity model, custom fields, wiki links, backlinks, search, tags, aliases.

4. `core/player-visibility`
   - Add campaign invites, free player accounts, entity/field visibility, player portal.

5. `core/session-cockpit`
   - Add sessions, scenes, scratchpad, references, initiative/combat scaffolding, dice roller.

6. `core/content-packs`
   - Add pack schema, validation, import/export, install mappings, provenance/license metadata.

7. `commerce/subscriptions-packs`
   - Add Stripe subscriptions, free/pro entitlements, paid pack purchases, official/curated pack library.

8. `ops/production-hardening`
   - Add backups/export jobs, observability, rate limits, audit logs, security review, Playwright coverage.

9. `future/ai-ready-context`
   - Add context-selection abstractions, visibility-safe text extraction, audit logs, provider adapter boundaries, but no AI generation until explicitly scoped.

## Assumptions

- No existing data migration.
- Realmory is a web app with frontend and backend.
- Monorepo is preferred.
- Serious home DMs are the first audience.
- Players are free.
- Store launches as official/curated packs, not fully open marketplace.
- AI is deferred but architected for opt-in context later.
- System-agnostic and IP-safe by default.
