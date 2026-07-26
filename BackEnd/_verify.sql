SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'soldier'
  AND column_name IN ('attendance_type_id', 'attendance');

SELECT t.typname AS enum_name
FROM pg_type t
JOIN pg_catalog.pg_enum e ON t.oid = e.enumtypid
GROUP BY t.typname;

SELECT * FROM "_prisma_migrations" ORDER BY started_at DESC LIMIT 5;
