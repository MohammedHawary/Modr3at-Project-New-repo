import { PrismaClient } from "@prisma/client";

const p = new PrismaClient({ datasources: { db: { url: "postgresql://postgres:123@localhost:5432/manzomet_modr3at_dev?schema=public" } } });

const columns = await p.$queryRawUnsafe(
  `SELECT column_name, data_type, is_nullable
   FROM information_schema.columns
   WHERE table_name = 'soldier'
     AND column_name IN ('attendance_type_id', 'attendance')`
);
console.log("=== Soldier columns: attendance vs attendance_type_id ===");
console.table(columns);

const enums = await p.$queryRawUnsafe(
  `SELECT t.typname AS enum_name
   FROM pg_type t JOIN pg_catalog.pg_enum e ON t.oid = e.enumtypid
   GROUP BY t.typname`
);
console.log("\n=== Enums ===");
console.table(enums);

const migrations = await p.$queryRawUnsafe(
  `SELECT migration_name, finished_at, success FROM _prisma_migrations ORDER BY started_at DESC LIMIT 5`
);
console.log("\n=== Recent migrations ===");
console.table(migrations);

await p.$disconnect();
