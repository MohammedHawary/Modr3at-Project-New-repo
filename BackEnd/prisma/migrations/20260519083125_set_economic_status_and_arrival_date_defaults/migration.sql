/*
  Warnings:

  - Made the column `economic_status` on table `soldiers` required. This step will fail if there are existing NULL values in that column.
  - Made the column `arrival_date` on table `soldiers` required. This step will fail if there are existing NULL values in that column.

*/
-- Update existing NULL values to MEDIUM
UPDATE "soldiers" SET "economic_status" = 'MEDIUM' WHERE "economic_status" IS NULL;

-- Set arrival_date to current timestamp for existing NULL values
UPDATE "soldiers" SET "arrival_date" = CURRENT_TIMESTAMP WHERE "arrival_date" IS NULL;

-- AlterTable
ALTER TABLE "soldiers"
  ALTER COLUMN "economic_status" SET DEFAULT 'MEDIUM',
  ALTER COLUMN "economic_status" SET NOT NULL,
  ALTER COLUMN "arrival_date" SET DEFAULT CURRENT_TIMESTAMP,
  ALTER COLUMN "arrival_date" SET NOT NULL;
