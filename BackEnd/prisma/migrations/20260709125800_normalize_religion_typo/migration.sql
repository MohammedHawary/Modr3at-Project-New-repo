DO $migration$
DECLARE
  religion_type_name text;
BEGIN
  SELECT t.typname
  INTO religion_type_name
  FROM pg_attribute a
  JOIN pg_class c ON c.oid = a.attrelid
  JOIN pg_namespace n ON n.oid = c.relnamespace
  JOIN pg_type t ON t.oid = a.atttypid
  WHERE n.nspname = 'public'
    AND c.relname = 'soldiers'
    AND a.attname = 'religion'
    AND a.attnum > 0
    AND NOT a.attisdropped;

  IF religion_type_name = 'text' THEN
    EXECUTE $sql$
      UPDATE "public"."soldiers"
      SET "religion" = 'مسيحى'
      WHERE "religion" = 'مسيحي'
    $sql$;
  END IF;
END $migration$;
