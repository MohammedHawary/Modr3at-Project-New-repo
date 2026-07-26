# AGENTS.md - Manzomet Modr3at

## Package Manager

**Always use `bun`**, not npm.

```bash
bun install          # instead of npm install
bun add <package>    # instead of npm install <package>
bun run <script>     # instead of npm run <script>
```

## Running the App

```bash
bun run start:dev     # dev server with watch
bun run start         # production (reads .env.production)
bun run typecheck     # TypeScript check
bun run lint         # oxlint
bun run format       # oxfmt
```

Rate limiting is disabled (ThrottlerModule removed from app.module.ts).

## Database (Prisma 7)

```bash
bun run db:generate:dev     # generate client (dev)
bun run db:generate:prod   # generate client (prod)
bun run db:migrate:dev -- <name>  # create migration
bun run db:seed:dev        # seed dev database
bun run db:studio:dev      # Prisma Studio (port 5555)
bun run db:reset:dev       # destructive reset
```

Environment files: `.env.development`, `.env.test`, `.env.production` (keep untracked).

## Module Structure

```
src/modules/<module>/
├── dtos/                 # create, update, response DTOs
├── types/                 # interfaces (if needed)
├── utils/                # helpers (if needed)
├── <module>.repository.ts
├── <module>.service.ts
├── <module>.controller.ts
└── <module>.module.ts
```

Each module extends `BaseRepository` from `src/common/repositories/base.repository.js`.

## Imports - CRITICAL

**Always use `.js` extension for local imports:**

```typescript
import { PrismaService } from "../common/db/prisma.service.js";
import { SomeDto } from "./dtos/some.dto.js";
```

Never use inline imports like `import("./path").Type`.

## Query Parameters - REQUIRED for GET endpoints

Global `ValidationPipe` has `forbidNonWhitelisted: true`. Query params MUST be in a DTO or you'll get 400.

**Pattern:**

```typescript
// dto/query-user.dto.ts
import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString } from "class-validator";

export class QueryUserDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}

// controller
@Get()
findAll(@Query() query: QueryUserDto) {}
```

**If you skip this and use `@Query("search") search?: string`, the endpoint will return 400 when `?search=` is passed.**

See existing examples: `src/modules/users/dtos/query-user.dto.ts`

## Code Style Rules

Extract complex logic to private methods:

```typescript
// BAD: 15+ lines of conditionals inline
async findAll(filters) {
  const where: Prisma.SomeWhereInput = {};
  if (filters?.X) where.X = filters.X;
  if (filters?.Y) where.Y = filters.Y;
  // ... 15 more lines
}

// GOOD: extracted to builder method
async findAll(filters) {
  return this.repo.findMany({ where: this.buildFilters(filters) });
}

private buildFilters(filters): Prisma.SomeWhereInput { ... }
```

## API Defaults

- Global prefix: `/api/v1` (configurable via `API_PREFIX`)
- Swagger: `/api/docs`
- Port: `3001` (dev), `3002` (production)

## Auth

- JWT-based with minimal claims: `sub`, `role`, `userType`, `jwtVersion`
- Profile fields (`label`, `unitId`) returned in responses, not in token

## Key Files

- `src/common/db/prisma.service.js` - Prisma service
- `src/common/repositories/base.repository.js` - Base repository
- `src/common/filters/` - Exception filters
- `src/common/interceptors/` - Response wrapper
- `prisma/schema.prisma` - Database schema
