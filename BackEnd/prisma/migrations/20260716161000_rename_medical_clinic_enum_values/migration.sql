-- Replace the old 9-value ClinicType enum with the new 4-value medical clinic enum.
-- Existing specialty-like visit values are folded into internal_clinic.

CREATE TYPE "ClinicType_new" AS ENUM (
  'internal_clinic',
  'external_clinic',
  'emergancy_clinic',
  'lgna_olia_clinic'
);

ALTER TABLE "medical_visits"
ALTER COLUMN "clinic"
TYPE "ClinicType_new"
USING (
  CASE
    WHEN "clinic"::text IN (
      'GENERAL_PRACTICE',
      'DENTAL',
      'ORTHOPEDIC',
      'DERMATOLOGY',
      'PSYCHIATRIC',
      'SURGERY'
    ) THEN 'internal_clinic'::"ClinicType_new"
    WHEN "clinic"::text = 'SPECIALIST' THEN 'external_clinic'::"ClinicType_new"
    WHEN "clinic"::text = 'EMERGENCY' THEN 'emergancy_clinic'::"ClinicType_new"
    WHEN "clinic"::text = 'OTHER_CLINIC' THEN 'lgna_olia_clinic'::"ClinicType_new"
    WHEN "clinic"::text = 'internal_clinic' THEN 'internal_clinic'::"ClinicType_new"
    WHEN "clinic"::text = 'external_clinic' THEN 'external_clinic'::"ClinicType_new"
    WHEN "clinic"::text = 'emergancy_clinic' THEN 'emergancy_clinic'::"ClinicType_new"
    WHEN "clinic"::text = 'lgna_olia_clinic' THEN 'lgna_olia_clinic'::"ClinicType_new"
    ELSE 'internal_clinic'::"ClinicType_new"
  END
);

DROP TYPE "ClinicType";
ALTER TYPE "ClinicType_new" RENAME TO "ClinicType";
