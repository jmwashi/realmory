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
