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

System posture: **system-flexible core with a D&D-style default experience**. Realmory should launch feeling natural for D&D/fantasy-d20 home campaigns, while keeping the engine portable through configurable system packs. The default pack should include table-operational concepts such as HP, AC/defense, initiative, conditions, senses, speeds, ability scores, saves, skills, resources, spellcasting, encounter role, loot, and scene readiness. Avoid depending on protected official D&D text or closed IP; use original labels, SRD/open-compatible terminology where appropriate, and user-entered/custom content.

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
- Choose or configure system pack; default should be D&D/fantasy-d20 shaped.
- Create linked entries: characters, locations, factions, items, lore, documents, notes, rules, sessions, scenes.
- Track live campaign-operational details on entries: NPC/monster HP, conditions, current location, attitude, initiative notes, resources, secrets, hooks, scene readiness, and encounter relevance.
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
- Built-in entity types must support campaign operation, not only worldbuilding. Characters/NPCs need run-at-table fields such as HP/current HP, AC/defense, conditions, role, location, attitude, initiative, stat notes, resources, and secrets. Locations need hazards, DCs, encounters, treasure, clues, and scene readiness. Items need owner, charges/uses, attunement/equivalent, value, rarity, and mechanical notes. Rules need trigger, ruling, source/provenance, and table-facing summary.
- Default type templates should feel D&D/fantasy-d20-first while leaving room for non-D&D system packs to replace terminology and fields.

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

Updated May 6, 2026 after the core entities graph MVP on `core/entities-graph`.

Current branch:

- `core/entities-graph`

Committed scaffold/base history:

- `10efdf4` - `Initialize monorepo scaffolding`
- `d970a27` - `Treat Next env declarations as generated`
- `7298e8c` - `Update build brief handoff`
- `ad591ab` - `Add core data-auth with Prisma, auth, and web flows`
- `a94a027` - `Add topbar, theme toggle, user menu, settings`
- `cdc1a63` - `Add landing page polish and update build brief`
- `0b29282` - `Add core entities graph`

Important local-only files and artifacts:

- `PLAN.md` is intentionally ignored by Git. It can be used as local working guidance, but it should not be committed.
- `.tools/` is ignored and currently contains a portable Node.js `v22.22.2` runtime used by this Codex shell because the inherited PATH did not expose Node/pnpm.
- `packages/db/src/generated/` is ignored Prisma generated client output.
- `apps/web/next-env.d.ts`, `node_modules`, `.next`, `.turbo`, and `*.tsbuildinfo` are ignored/generated.
- `apps/web/test-results/` is ignored Playwright generated output.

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

Landing page polish committed in `cdc1a63`:

- Added `framer-motion` (^12.38.0) and `lucide-react` (^1.14.0) dependencies.
- Cinzel display font loaded via `next/font/google` with CSS variable `--font-display`, applied to `<html>` element.
- New `apps/web/src/app/landing-motion.tsx` — Client-side Framer Motion wrappers: `FadeIn`, `FadeInSection`, `StaggerChildren`, `StaggerItem`. Scroll-triggered entrance animations with `whileInView`, stagger delays, and `viewport: { once: true }`.
- Landing page restructured from sidebar layout to full-width stacked sections: hero, signal cards, features list, world-building grid.
- Lucide icons added to signal cards (`BookOpen`, `EyeOff`, `Map`), feature rows (`Brain`, `Layers`, `Lock`), and world-building cells (`Clock`, `MapPin`, `BookMarked`, `Archive`).
- New CSS: hero glow effect (dual radial gradients with blur), dot-grid background pattern, `landing-hero`/`landing-signals`/`landing-section` section styles, `signal-card` with icon badges, `feature-row` with icon column, `world-cell` grid items, responsive breakpoints.
- New theme variables: `--hero-glow-1`, `--hero-glow-2`, `--section-divider`, `--dot-grid-color` in both dark and light themes.
- `StaggerItem` renders `<motion.article>` with `data-tone` attribute for existing tone-based color styling.

Legacy web app routes before entities graph (superseded):

- `/ ` — Public landing page (static).
- `/sign-in` — Auth sign-in (dynamic).
- `/sign-up` — Auth sign-up (dynamic).
- `/app` — Campaign dashboard (dynamic, protected).
- `/app/settings` — Profile and password settings (dynamic, protected).
- `/campaigns/[campaignId]` — Campaign detail (dynamic, protected, membership-gated).
- `/api/auth/[...all]` — Better Auth catch-all API.

Current web app routes after entities graph and custom entity types:

- `/ ` - Public landing page (static).
- `/sign-in` - Auth sign-in (dynamic).
- `/sign-up` - Auth sign-up (dynamic).
- `/app` - Campaign dashboard (dynamic, protected).
- `/app/settings` - Profile and password settings (dynamic, protected).
- `/campaigns/[campaignId]` - Campaign entity library / world index (dynamic, protected, membership-gated).
- `/campaigns/[campaignId]/entities/new` - Create campaign entity.
- `/campaigns/[campaignId]/entities/[entityId]` - Entity detail with fields, aliases, tags, outbound links, backlinks, unresolved links, and private DM notes.
- `/campaigns/[campaignId]/entities/[entityId]/edit` - Edit campaign entity.
- `/campaigns/[campaignId]/entity-types/new` - Create custom entity type with field definitions.
- `/campaigns/[campaignId]/entity-types/[entityTypeId]/edit` - Edit custom entity type (non-core types only).
- `/api/auth/[...all]` - Better Auth catch-all API.

Core entities graph MVP completed on `core/entities-graph`:

- Added Prisma models and migration for `EntityType`, `Entity`, `EntityField`, `EntityAlias`, `EntityTag`, `EntityTagging`, and `EntityLink`.
- Added campaign-scoped core entity types: Character, Location, Faction, Item, Lore, Document, Rule, Note.
- Added domain validation, entity permissions, title/alias/tag normalization, and deterministic wiki-link parsing for `[[Target]]` and `[[Target|label]]`.
- Added permission-aware repository APIs for type listing, entity list/search/detail/create/update/archive, backlinks, unresolved links, and core type seeding.
- Campaign pages now provide a usable DM-facing entity library, create/edit forms, detail views, aliases, tags, search, wiki links, backlinks, unresolved-link surfacing, and private DM notes.
- Existing auth form submit path was made hydration-safe after Playwright exposed a stale pre-hydration submit bug.
- Playwright smoke now covers email sign-up, campaign creation, entity creation, wiki-link editing, unresolved-link display, and backlink navigation.

Custom entity types and wiki link improvements on `core/dnd-operational-templates`:

- Widened `EntityTypeKey` from a closed 8-value union to `string`, introduced `CoreEntityTypeKey` for the hardcoded core types.
- Added `isCore` boolean column to `EntityType` Prisma model (migration `20260506200000_add_entity_type_is_core`). Existing types set to `isCore = true`.
- Added `slugifyEntityTypeName()` utility and Zod schemas for custom entity type create/update.
- Added DB functions: `createCustomEntityType`, `updateCustomEntityType`, `deleteCustomEntityType`, `getEntityTypeForCampaign`, `getEntityPreview`.
- Refactored `buildEntityFieldRows` and `prepareEntityFieldValues` to accept field definitions from the DB record instead of hardcoded core type lookup, enabling custom type fields.
- Custom entity type CRUD: new/edit pages with dynamic field builder (label, key, kind, group, options for select types).
- Campaign page sidebar shows "+" button for creating custom types, "custom" badge and edit link for non-core types.
- Wiki link fix: `stripWikiLinks()` helper removes `[[...]]` syntax from entity card summaries to prevent nested `<a>` tags.
- Hover entity preview cards: `WikiLinkWithPreview` client component fetches lightweight entity preview on 200ms hover delay, caches results client-side, shows floating card with type pill, title, summary snippet, and tags.

New files created:
- `apps/web/src/app/campaigns/[campaignId]/entity-types/entity-type-form.tsx` — Client component for custom entity type form with dynamic field builder.
- `apps/web/src/app/campaigns/[campaignId]/entity-types/new/page.tsx` — Create custom entity type page.
- `apps/web/src/app/campaigns/[campaignId]/entity-types/[entityTypeId]/edit/page.tsx` — Edit custom entity type page.
- `apps/web/src/app/campaigns/[campaignId]/entities/wiki-link-preview.tsx` — Client component for hover preview cards on wiki links.
- `packages/db/prisma/migrations/20260506200000_add_entity_type_is_core/migration.sql` — Migration adding `is_core` column.

Visual redesign completed on `core/dnd-operational-templates` (May 2026):

- Full visual redesign implemented from `realmory-design/` design prototype bundle.
- Three theme variants defined (Atlas — petrol & brass, Ledger — ivory & ink, Cinder — near-black & ember). Ledger is the active/default theme; toggle shows all three but they all render Ledger until remaining themes are implemented.
- Design source files live in `realmory-design/project/` (HTML/CSS/JS prototypes, not production code — used as reference only).
- Font stack changed: Inter Tight (body), Instrument Serif (display/serif), JetBrains Mono (mono). Loaded via `next/font/google`.
- Layout shifted from topbar-only to **sidebar + topbar**: 240px sidebar with brand, campaign switcher, navigation, library sub-nav, sessions sub-nav, and user footer; 52px topbar with breadcrumbs, search, and action buttons.
- Four primary app screens fully implemented from design mockups:
  - **Dashboard** (`/app`): Session prep overview, threads in motion, recent entities, party panel.
  - **Library** (`/campaigns/[id]`): Filter toolbar, grid/list toggle, 3-column entity cards.
  - **Entity Detail** (`/campaigns/[id]/entities/[id]`): Portrait + vitals + stat block + description + right rail.
  - **Cockpit** (`/campaigns/[id]/sessions/[id]`): Initiative tracker + scene/scratchpad + dice roller/pinned refs.
- Where backend data doesn't exist yet (initiative, dice rolls, scene state), hardcoded sample data from the design prototype is used so the UI is complete and interactive.
- Ledger-specific decorative flair: gilded double-frame panels, ❦ fleuron ornaments on eyebrow labels, Instrument Serif display headings with ruled double-line ::after, illuminated drop caps, parchment texture background.
- CSS design system uses variables: `--bg`, `--bg-2`, `--panel`, `--panel-2`, `--line`, `--line-2`, `--ink` through `--ink-4`, `--accent`/`--accent-2`/`--accent-tint`, `--brass`/`--brass-tint`, `--rust`/`--rust-tint`, `--slate`/`--slate-tint`, `--shadow`, `--grid`.
- Component classes: `.panel`, `.btn`/`.btn.primary`/`.btn.ghost`/`.btn.sm`, `.chip`, `.pill`/`.pill.brass`/`.pill.rust`/`.pill.slate`/`.pill.muted`, `.eyebrow`, `.mono`, `.display`, `.drop-cap`.

New files created in visual redesign:
- `apps/web/src/app/app/app-sidebar.tsx` — Client component for sidebar navigation.
- `apps/web/src/app/app/app-shell.tsx` — Layout wrapper providing sidebar + main grid.
- `apps/web/src/components/flair.tsx` — Decorative SVG components (FlairFleuron, FlairDropCapFrame, FlairDoubleRule).

DnD operational templates and combat toggle (on `core/dnd-operational-templates`):

- **Combat-ready toggle**: Characters now have a `combatReady` checkbox field (identity group). When enabled, the character gets a full 5e-style stat block on the entity view page. When disabled, combat fields are hidden from both form and view — useful for lore/background NPCs.
- **5e ability scores**: Six dedicated numeric fields (STR, DEX, CON, INT, WIS, CHA) with min 1 / max 30 validation, added to the combat group with sortOrder 0–5. Modifiers auto-calculated as `Math.floor((score - 10) / 2)`.
- **Additional combat fields**: savingThrows, skills, languages, challengeRating (sortOrder 6–9) added before existing combat fields (currentHp at 10+).
- **Type-aware entity view**: Entity detail page now renders different layouts based on entity type. Combat-ready characters get a 6-column ability score grid + detail fields (speed, senses, languages, saves, skills, CR) + quick-edit HP/AC counters. Non-combat characters get clean identity/description panels without stat blocks. Non-character entities keep the generic field group layout.
- **Entity form combat toggle**: When character type is selected, checking/unchecking "Combat-ready" dynamically shows/hides the combat field group in the form.
- **Wiki link/preview CSS**: All wiki link, entity preview card, and autocomplete dropdown CSS classes were restored to globals.css after the Ledger theme rewrite. Classes: `.wiki-link`, `.wiki-link--resolved`, `.wiki-link--unresolved`, `.wiki-link-wrapper`, `.entity-preview-card`, `.entity-type-pill`, `.wiki-textarea-wrapper`, `.wiki-autocomplete`, `.wiki-autocomplete-item`, `.wiki-autocomplete-empty`.
- **Tag filter redesign**: Library page tags replaced with a popover multi-select component (`tag-filter.tsx`). Tags button opens a popover with all tags as toggle chips. Multiple tags can be selected (AND logic). Active tags shown as inline chips with × remove. URL param: `tag=foo,bar` (comma-separated). DB layer updated to support `tags?: string[]` in `listEntitiesForUser`.

New files:
- `apps/web/src/app/campaigns/[campaignId]/tag-filter.tsx` — Client component for tag popover multi-select.

Modified files:
- `apps/web/src/app/globals.css` — Added wiki link, preview card, and autocomplete CSS.
- `apps/web/src/app/campaigns/[campaignId]/page.tsx` — Replaced tag chips with TagFilter popover, multi-tag URL support.
- `packages/domain/src/index.ts` — Added combatReady, 6 ability scores, savingThrows, skills, languages, challengeRating to character type.
- `packages/db/src/index.ts` — Added `tags?: string[]` to listEntitiesForUser and buildEntityListWhere for multi-tag AND filtering.
- `apps/web/src/app/campaigns/[campaignId]/entities/[entityId]/page.tsx` — Type-aware entity view with CharacterStatBlock, CharacterVitals, CharacterFieldPanels components.
- `apps/web/src/app/campaigns/[campaignId]/entities/entity-form.tsx` — Combat toggle hides/shows combat field group.

Verified: `pnpm typecheck`, `pnpm lint`, and `pnpm build` all pass clean.

Recommended next work:

- Add Item operational fields: owner, rarity, value, charges/uses, attunement/equivalent, mechanical effect summary, identify/reveal state, and linked handout.
- Add a campaign operation layer next: sessions, scenes, encounter roster, initiative/combat state, dice notation, scratchpad, and quick reference panels that pull from entities.
- Keep commerce, content packs, and AI out of the immediate next branch except where data shape needs to remain compatible.
- Implement Atlas and Cinder themes (variable definitions already in place, just need flair/decoration CSS and active toggle behavior).

## Branch And Commit Plan

Build in logical branches and commits:

1. `init/scaffolding`
   - Create monorepo, tooling, CI, formatting, linting, typecheck, env validation.

2. `core/data-auth`
   - Add Postgres schema, Prisma migrations, app-owned auth, workspaces, campaigns, memberships.

3. `core/entities-graph`
   - Add entity model, custom fields, wiki links, backlinks, search, tags, aliases.

4. `core/dnd-operational-templates`
   - Expand default entity templates into D&D/fantasy-d20 operational sheets for characters/NPCs/monsters, locations/scenes, items, factions, lore, rules, and notes. Add run-state fields such as HP, AC/defense, conditions, resources, initiative notes, hazards, DCs, treasure, clues, and scene readiness.

5. `core/session-cockpit`
   - Add sessions, scenes, scratchpad, references, initiative/combat scaffolding, dice roller, encounter roster, and quick operational panels that draw from entity run-state.

6. `core/player-visibility`
   - Add campaign invites, free player accounts, entity/field visibility, player portal.

7. `core/content-packs`
   - Add pack schema, validation, import/export, install mappings, provenance/license metadata.

8. `commerce/subscriptions-packs`
   - Add Stripe subscriptions, free/pro entitlements, paid pack purchases, official/curated pack library.

9. `ops/production-hardening`
   - Add backups/export jobs, observability, rate limits, audit logs, security review, Playwright coverage.

10. `future/ai-ready-context`

- Add context-selection abstractions, visibility-safe text extraction, audit logs, provider adapter boundaries, but no AI generation until explicitly scoped.

## Assumptions

- No existing data migration.
- Realmory is a web app with frontend and backend.
- Monorepo is preferred.
- Serious home DMs are the first audience.
- Players are free.
- Store launches as official/curated packs, not fully open marketplace.
- AI is deferred but architected for opt-in context later.
- Default experience is D&D/fantasy-d20 shaped, while the architecture remains system-flexible and IP-safe.
