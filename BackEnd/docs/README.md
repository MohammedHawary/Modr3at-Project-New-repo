# Manzomet Modr3at Documentation

## Contents

- **[ERD.md](ERD.md)** - Entity Relationship Diagram
  - Complete database schema
  - Entity definitions and fields
  - Relationships between models
  - Indexes and constraints

- **[API.md](API.md)** - API Documentation
  - Base URL and endpoints
  - Authentication (JWT)
  - Role-based access control
  - All CRUD operations
  - Query parameters
  - Enums reference

- **[PROJECT_GUIDE.md](PROJECT_GUIDE.md)** - Project Architecture Guide
  - Tech stack
  - Architecture patterns
  - Database & Prisma
  - Local development commands

- **[SECURITY_CHANGES.md](SECURITY_CHANGES.md)** - Security hardening change log
  - Implemented security fixes by area
  - Code-level references and snippets
  - Runtime validation/audit status

## Quick Links

- **Swagger UI**: `http://localhost:3000/api/docs` (enabled outside production, or set `ENABLE_SWAGGER=true`)
- **API Base URL**: `http://localhost:3000/api/v1`

## Database

- PostgreSQL with Prisma ORM v7
- Generated client: `src/generated/prisma/`
