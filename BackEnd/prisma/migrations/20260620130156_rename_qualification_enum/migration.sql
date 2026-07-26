-- AlterEnum
-- This migration renames the enum value 'عاده' to 'عادة' in the Qualification enum
BEGIN;

CREATE TYPE "Qualification_new" AS ENUM ('عالي', 'فوق المتوسط', 'متوسط', 'عادة');

ALTER TABLE "soldiers" ALTER COLUMN "qualification" DROP DEFAULT;

ALTER TABLE "soldiers" ALTER COLUMN "qualification" TYPE "Qualification_new" USING (CASE "qualification"::text WHEN 'عاده' THEN 'عادة'::"Qualification_new" ELSE "qualification"::text::"Qualification_new" END);

ALTER TYPE "Qualification" RENAME TO "Qualification_old";

ALTER TYPE "Qualification_new" RENAME TO "Qualification";

DROP TYPE "Qualification_old";

ALTER TABLE "soldiers" ALTER COLUMN "qualification" SET DEFAULT 'عادة';

COMMIT;
