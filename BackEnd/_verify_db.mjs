import pg from "pg";

const pool = new pg.Pool({
  connectionString: "postgresql://postgres:123@localhost:5432/manzomet_modr3at_dev?schema=public",
});

const cols = await pool.query(
  `SELECT column_name, data_type, is_nullable
   FROM information_schema.columns
   WHERE table_name = 'soldiers'
     AND column_name IN ('attendance_type_id', 'attendance')`
);
console.log("=== Soldier columns ===");
console.table(cols.rows);

const enums = await pool.query(
  `SELECT t.typname FROM pg_type t
   JOIN pg_catalog.pg_enum e ON t.oid = e.enumtypid
   GROUP BY t.typname`
);
console.log("\n=== Enum types ===");
console.table(enums.rows);

const migs = await pool.query(
  `SELECT migration_name, finished_at, success
   FROM _prisma_migrations
   ORDER BY started_at DESC LIMIT 3`
);
console.log("\n=== Recent migrations ===");
console.table(migs.rows);

const soldiers = await pool.query(
  `SELECT id, name, military_number, attendance_type_id FROM soldiers LIMIT 5`
);
console.log("\n=== Soldiers (first 5) ===");
console.table(soldiers.rows);

await pool.end();
