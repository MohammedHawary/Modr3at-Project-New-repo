/*
  Warnings:

  - The values [LOW,MEDIUM,HIGH] on the enum `EconomicStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [SINGLE,MARRIED] on the enum `MaritalStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [MUSLIM,CHRISTIAN] on the enum `Religion` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `attendance` on the `soldiers` table. All the data in the column will be lost.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "EconomicStatus_new" AS ENUM ('منخفض', 'متوسط', 'مرتفع');
ALTER TABLE "public"."soldiers" ALTER COLUMN "economic_status" DROP DEFAULT;
ALTER TABLE "soldiers" ALTER COLUMN "economic_status" TYPE "EconomicStatus_new" USING (
  CASE "economic_status"::text
    WHEN 'LOW' THEN 'منخفض'::"EconomicStatus_new"
    WHEN 'MEDIUM' THEN 'متوسط'::"EconomicStatus_new"
    WHEN 'HIGH' THEN 'مرتفع'::"EconomicStatus_new"
    WHEN 'منخفض' THEN 'منخفض'::"EconomicStatus_new"
    WHEN 'متوسط' THEN 'متوسط'::"EconomicStatus_new"
    WHEN 'مرتفع' THEN 'مرتفع'::"EconomicStatus_new"
    ELSE 'متوسط'::"EconomicStatus_new"
  END
);
ALTER TYPE "EconomicStatus" RENAME TO "EconomicStatus_old";
ALTER TYPE "EconomicStatus_new" RENAME TO "EconomicStatus";
DROP TYPE "public"."EconomicStatus_old";
ALTER TABLE "soldiers" ALTER COLUMN "economic_status" SET DEFAULT 'متوسط';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "MaritalStatus_new" AS ENUM ('أعزب', 'متزوج');
ALTER TABLE "public"."soldiers" ALTER COLUMN "marital_status" DROP DEFAULT;
ALTER TABLE "soldiers" ALTER COLUMN "marital_status" TYPE "MaritalStatus_new" USING (
  CASE "marital_status"::text
    WHEN 'SINGLE' THEN 'أعزب'::"MaritalStatus_new"
    WHEN 'MARRIED' THEN 'متزوج'::"MaritalStatus_new"
    WHEN 'أعزب' THEN 'أعزب'::"MaritalStatus_new"
    WHEN 'متزوج' THEN 'متزوج'::"MaritalStatus_new"
    ELSE 'أعزب'::"MaritalStatus_new"
  END
);
ALTER TYPE "MaritalStatus" RENAME TO "MaritalStatus_old";
ALTER TYPE "MaritalStatus_new" RENAME TO "MaritalStatus";
DROP TYPE "public"."MaritalStatus_old";
ALTER TABLE "soldiers" ALTER COLUMN "marital_status" SET DEFAULT 'أعزب';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "Religion_new" AS ENUM ('مسلم', 'مسيحى');
ALTER TABLE "public"."soldiers" ALTER COLUMN "religion" DROP DEFAULT;
ALTER TABLE "soldiers" ALTER COLUMN "religion" TYPE "Religion_new" USING (
  CASE "religion"::text
    WHEN 'MUSLIM' THEN 'مسلم'::"Religion_new"
    WHEN 'CHRISTIAN' THEN 'مسيحى'::"Religion_new"
    WHEN 'مسيحي' THEN 'مسيحى'::"Religion_new"
    WHEN 'مسلم' THEN 'مسلم'::"Religion_new"
    WHEN 'مسيحى' THEN 'مسيحى'::"Religion_new"
    ELSE 'مسلم'::"Religion_new"
  END
);
ALTER TYPE "Religion" RENAME TO "Religion_old";
ALTER TYPE "Religion_new" RENAME TO "Religion";
DROP TYPE "public"."Religion_old";
ALTER TABLE "soldiers" ALTER COLUMN "religion" SET DEFAULT 'مسلم';
COMMIT;

-- DropIndex
DROP INDEX "soldiers_attendance_idx";

-- AlterTable
ALTER TABLE "soldiers" DROP COLUMN "attendance",
ADD COLUMN     "attendance_type_id" INTEGER,
ALTER COLUMN "marital_status" SET DEFAULT 'أعزب',
ALTER COLUMN "religion" SET DEFAULT 'مسلم',
ALTER COLUMN "economic_status" SET DEFAULT 'متوسط';

-- DropEnum
DROP TYPE "AttendanceStatus";

-- CreateIndex
CREATE INDEX "soldiers_attendance_type_id_idx" ON "soldiers"("attendance_type_id");

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_attendance_type_id_fkey" FOREIGN KEY ("attendance_type_id") REFERENCES "attendance_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;
