ALTER TABLE "medical_visits" ADD COLUMN "result_treatment" TEXT DEFAULT '';

UPDATE "medical_visits"
SET "result_treatment" = "treatment"
WHERE "clinic" <> 'internal_clinic' AND COALESCE("treatment", '') <> '';
