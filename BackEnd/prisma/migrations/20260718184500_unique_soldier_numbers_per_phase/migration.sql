DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM soldiers
    WHERE phase_id IS NOT NULL
    GROUP BY phase_id, military_number
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot add unique constraint: duplicate military_number values exist in the same phase';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM soldiers
    WHERE phase_id IS NOT NULL
    GROUP BY phase_id, registry_number
    HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Cannot add unique constraint: duplicate registry_number values exist in the same phase';
  END IF;
END $$;

ALTER TABLE soldiers DROP CONSTRAINT IF EXISTS soldiers_military_number_key;

CREATE UNIQUE INDEX soldiers_phase_id_military_number_key
ON soldiers(phase_id, military_number);

CREATE UNIQUE INDEX soldiers_phase_id_registry_number_key
ON soldiers(phase_id, registry_number);
