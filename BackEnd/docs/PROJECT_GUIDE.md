# Manzomet Modr3at: Unified Project Guide

Last updated: 2026-04-15

This is the single source of truth for this repository. Legacy docs were consolidated to reduce duplication and outdated instructions.

## 1. Project Summary

Manzomet Modr3at is a NestJS backend for military unit management. It supports authentication, role-based access, organizational structure, soldier lifecycle tracking, medical/security workflows, training records, literacy tracking, and supply distribution.

## 2. Current Stack

- Runtime: Node.js 20+
- Package manager: Bun
- Framework: NestJS 11
- ORM: Prisma 7 (`prisma-client` generator)
- Database: PostgreSQL
- Language: TypeScript + ESM
- Validation: `class-validator`, `class-transformer`
- API docs: Swagger at `/api/docs`

## 3. Runtime and API Basics

- Global API prefix: `/api/v1` (configurable with `API_PREFIX`)
- Swagger endpoint: `/api/docs`
- Default local port: `3000`
- CORS origins: from `CORS_ORIGIN` (comma-separated), fallback `*`

## 4. Architecture

The codebase follows feature modules under `src/modules`, with shared utilities under `src/common`.

Main layering pattern:

1. Controller
2. Service
3. Repository
4. Prisma

Core shared components:

- `src/common/db`: Prisma setup and service
- `src/common/repositories`: base repository helpers
- `src/common/dtos`: shared DTOs (for example pagination)
- `src/common/filters`: global exception filter
- `src/common/interceptors`: global response wrapper
- `src/common/i18n`: translation module and messages

## 5. Active Modules (from AppModule)

- `auth`, `users`
- `units`, `sub-units`, `phases`, `soldiers`
- `barracks`, `bathrooms`, `custom-broken-items`
- `attendance-types`
- `medical-visits`, `medical-settings`, `dismissal-records`, `serum-records`, `blood-donation-records`
- `security-records`, `security`
- `fitness-tests`, `fitness`
- `shooting-types`, `shooting-tests`, `shooting`
- `punishment-types`, `punishment-records`
- `literacy-courses`, `literacy-enrollments`, `literacy-progress`, `literacy`
- `supply-items`, `supply-distributions`, `supplies`
- `weapons`, `specializations`, `transfer-units`
- `site-content`, `site-images`, `theme-colors`
- `dashboard`, `upload`, `health`

Note: dedicated `/search` viewer endpoints were removed. Use resource endpoints with query params (pagination/filter/search) instead.

## 6. Data Model and ID Strategy

The schema is Prisma 7 and uses integer primary keys for core models (for example `User`, `Unit`, `SubUnit`, `Phase`, and domain tables).

Key points:

- IDs are `Int @id @default(autoincrement())`
- Prisma datasource URL is configured in `prisma.config.ts`
- Generated client output is `src/generated/prisma`

## 7. Auth and Authorization

Auth is JWT-based.

Role and type enums are defined in `prisma/schema.prisma`:

- `UserType`: `SYSTEM`, `UNIT`
- `UserRole`: `ADMIN`, `COMMANDER`, `OFFICER`, `VIEWER`, `PERSONNEL`, `MEDICAL`, `SECURITY`, `FITNESS`, `SUPPLIES`, `SHOOTING`, `LEADER`, `LEADER2`, `LITERACY`, `UNIT`

Typical guard usage includes JWT auth and role checks, plus unit scoping where needed.

## 8. Local Development

Use Bun commands:

```bash
bun install
bun run start:dev
```

Production start script builds before running:

```bash
bun run start:prod
```

## 9. Database and Prisma

Environment files:

- `.env.development`
- `.env.test`
- `.env.production`

The required variable is `DATABASE_URL` for the selected environment.

Useful commands:

```bash
# generate Prisma client
bun run db:generate

# apply dev migrations
bun run db:migrate -- <migration_name>

# seed database
bun run db:seed

# reset database (destructive)
bun run db:reset

# Prisma Studio
bun run db:studio
```

If reset/seed fails, first verify `DATABASE_URL` is defined in the correct env file.

## 10. Testing

```bash
# unit tests
bun run test

# e2e tests
bun run test:e2e

# coverage
bun run test:cov
```

## 11. API Usage and Documentation Strategy

- Prefer Swagger (`/api/docs`) for endpoint discovery.
- Keep this file focused on architecture, conventions, and operations.
- Avoid generating multiple overlapping docs files; update this file only.

## 12. Maintenance Rules for Docs

When requirements change:

1. Update this file in the same pull request as code changes.
2. Remove stale sections immediately.
3. Do not add new docs files unless there is a strong, long-term need.
