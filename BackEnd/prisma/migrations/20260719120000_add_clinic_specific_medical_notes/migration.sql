ALTER TABLE "medical_visits"
ADD COLUMN "external_notes" TEXT,
ADD COLUMN "emergency_notes" TEXT,
ADD COLUMN "committee_notes" TEXT;

UPDATE "medical_visits"
SET "external_notes" = COALESCE("external_notes", "result_notes")
WHERE "referred_to" = 'external_clinic' AND "result_notes" IS NOT NULL;

UPDATE "medical_visits"
SET "emergency_notes" = COALESCE("emergency_notes", "result_notes")
WHERE "referred_to" = 'emergancy_clinic' AND "result_notes" IS NOT NULL;

UPDATE "medical_visits"
SET "committee_notes" = COALESCE("committee_notes", "result_notes")
WHERE "referred_to" = 'lgna_olia_clinic' AND "result_notes" IS NOT NULL;

UPDATE "medical_visits"
SET "external_notes" = COALESCE("external_notes", "notes")
WHERE "clinic" = 'external_clinic' AND "notes" IS NOT NULL;

UPDATE "medical_visits"
SET "emergency_notes" = COALESCE("emergency_notes", "notes")
WHERE "clinic" = 'emergancy_clinic' AND "notes" IS NOT NULL;

UPDATE "medical_visits"
SET "committee_notes" = COALESCE("committee_notes", "notes")
WHERE "clinic" = 'lgna_olia_clinic' AND "notes" IS NOT NULL;
