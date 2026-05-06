# Realmory

Realmory is a TypeScript full-stack SaaS for tabletop RPG campaign memory, session prep, live DM operations, player-facing reveals, and portable adventure content.

## Stack

- pnpm workspaces and Turborepo
- Next.js App Router web app in `apps/web`
- Node/TypeScript worker in `apps/worker`
- Shared packages under `packages/*`
- TypeScript, ESLint, Prettier, Vitest, and CI from the scaffold branch

## Getting Started

Install Node.js 22 or newer, then enable pnpm through Corepack or install pnpm 10.

```bash
pnpm install
pnpm db:start
pnpm db:deploy
pnpm dev
```

Useful checks:

```bash
pnpm db:generate
pnpm lint
pnpm typecheck
pnpm test
pnpm build
```

Copy `.env.example` to `.env` for local development values.
