/*
  Warnings:

  - The values [DIVORCED,WIDOWED] on the enum `MaritalStatus` will be removed. If these variants are still used in the database, this will fail.
  - The values [JEWISH,OTHER] on the enum `Religion` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `punishment_type` on the `punishment_records` table. All the data in the column will be lost.
  - You are about to drop the column `secondary_attendance` on the `soldiers` table. All the data in the column will be lost.
  - You are about to drop the column `specialization` on the `soldiers` table. All the data in the column will be lost.
  - You are about to drop the column `transfer_unit` on the `soldiers` table. All the data in the column will be lost.
  - You are about to drop the column `weapon` on the `soldiers` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[enrollment_id,date]` on the table `literacy_progress` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `step` on the `literacy_progress` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `punishment_type_id` to the `punishment_records` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "MaritalStatus_new" AS ENUM ('SINGLE', 'MARRIED');
ALTER TABLE "public"."soldiers" ALTER COLUMN "marital_status" DROP DEFAULT;
ALTER TABLE "soldiers" ALTER COLUMN "marital_status" TYPE "MaritalStatus_new" USING ("marital_status"::text::"MaritalStatus_new");
ALTER TYPE "MaritalStatus" RENAME TO "MaritalStatus_old";
ALTER TYPE "MaritalStatus_new" RENAME TO "MaritalStatus";
DROP TYPE "public"."MaritalStatus_old";
ALTER TABLE "soldiers" ALTER COLUMN "marital_status" SET DEFAULT 'SINGLE';
COMMIT;

-- AlterEnum
BEGIN;
CREATE TYPE "Religion_new" AS ENUM ('MUSLIM', 'CHRISTIAN');
ALTER TABLE "public"."soldiers" ALTER COLUMN "religion" DROP DEFAULT;
ALTER TABLE "soldiers" ALTER COLUMN "religion" TYPE "Religion_new" USING ("religion"::text::"Religion_new");
ALTER TYPE "Religion" RENAME TO "Religion_old";
ALTER TYPE "Religion_new" RENAME TO "Religion";
DROP TYPE "public"."Religion_old";
ALTER TABLE "soldiers" ALTER COLUMN "religion" SET DEFAULT 'MUSLIM';
COMMIT;

-- AlterEnum
ALTER TYPE "UserRole" ADD VALUE 'SOCIAL';

-- DropIndex
DROP INDEX "literacy_progress_date_idx";

-- DropIndex
DROP INDEX "literacy_progress_enrollment_id_date_key";

-- DropIndex
DROP INDEX "medical_visits_soldier_id_clinic_date_idx";

-- DropIndex
DROP INDEX "medical_visits_soldier_id_date_idx";

-- DropIndex
DROP INDEX "supply_distributions_distributed_at_idx";

-- DropIndex
DROP INDEX "supply_distributions_supply_item_id_idx";

-- AlterTable
ALTER TABLE "attendance_types" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "barracks" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "bathrooms" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "blood_donation_records" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "blood_donation_soldiers" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "custom_broken_items" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "fitness_tests" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "literacy_progress" DROP COLUMN "step",
ADD COLUMN     "step" TEXT NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "medical_settings" ADD COLUMN     "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "medical_visits" ADD COLUMN     "hospital" TEXT DEFAULT '',
ADD COLUMN     "medical_status" TEXT DEFAULT '',
ADD COLUMN     "procedure" TEXT DEFAULT '',
ADD COLUMN     "referred_to" TEXT,
ALTER COLUMN "diagnosis" SET DEFAULT '',
ALTER COLUMN "treatment" SET DEFAULT '',
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "phases" ADD COLUMN     "selection_tested_count" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "punishment_records" DROP COLUMN "punishment_type",
ADD COLUMN     "punishment_type_id" INTEGER NOT NULL,
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "punishment_types" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "serum_records" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "serum_soldiers" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "shooting_tests" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "shooting_types" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "site_content" ALTER COLUMN "id" SET DEFAULT 1,
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "content" SET DEFAULT '{}';
DROP SEQUENCE "site_content_id_seq";

-- AlterTable
ALTER TABLE "site_images" ALTER COLUMN "id" SET DEFAULT 1,
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "images" SET DEFAULT '{}';
DROP SEQUENCE "site_images_id_seq";

-- AlterTable
ALTER TABLE "soldiers" DROP COLUMN "secondary_attendance",
DROP COLUMN "specialization",
DROP COLUMN "transfer_unit",
DROP COLUMN "weapon",
ADD COLUMN     "specialization_id" INTEGER,
ADD COLUMN     "sub_attendance_type_id" INTEGER,
ADD COLUMN     "transfer_unit_id" INTEGER,
ADD COLUMN     "weapon_id" INTEGER;

-- AlterTable
ALTER TABLE "specializations" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "sub_units" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "supply_distributions" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "supply_items" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "theme_colors" ALTER COLUMN "id" SET DEFAULT 1,
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "colors" SET DEFAULT '{}';
DROP SEQUENCE "theme_colors_id_seq";

-- AlterTable
ALTER TABLE "transfer_units" ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "weapons" ALTER COLUMN "updated_at" DROP DEFAULT;

-- DropEnum
DROP TYPE "LiteracyStep";

-- DropEnum
DROP TYPE "PunishmentTypeEnum";

-- CreateTable
CREATE TABLE "sub_attendance_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "attendanceTypeId" INTEGER NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#000000',
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sub_attendance_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_theme_preferences" (
    "user_id" INTEGER NOT NULL,
    "colors" JSONB,
    "design_tokens" JSONB,

    CONSTRAINT "user_theme_preferences_pkey" PRIMARY KEY ("user_id")
);

-- CreateTable
CREATE TABLE "social_status_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "is_critical" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "social_status_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "soldier_social_records" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "social_status_type_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "created_by" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "soldier_social_records_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "sub_attendance_types_name_attendanceTypeId_key" ON "sub_attendance_types"("name", "attendanceTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "social_status_types_name_key" ON "social_status_types"("name");

-- CreateIndex
CREATE INDEX "soldier_social_records_soldier_id_idx" ON "soldier_social_records"("soldier_id");

-- CreateIndex
CREATE INDEX "soldier_social_records_social_status_type_id_idx" ON "soldier_social_records"("social_status_type_id");

-- CreateIndex
CREATE UNIQUE INDEX "literacy_progress_enrollment_id_date_key" ON "literacy_progress"("enrollment_id", "date" DESC);

-- CreateIndex
CREATE INDEX "medical_visits_soldier_id_clinic_date_idx" ON "medical_visits"("soldier_id", "clinic", "date");

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_specialization_id_fkey" FOREIGN KEY ("specialization_id") REFERENCES "specializations"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_weapon_id_fkey" FOREIGN KEY ("weapon_id") REFERENCES "weapons"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_transfer_unit_id_fkey" FOREIGN KEY ("transfer_unit_id") REFERENCES "transfer_units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_sub_attendance_type_id_fkey" FOREIGN KEY ("sub_attendance_type_id") REFERENCES "sub_attendance_types"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_attendance_types" ADD CONSTRAINT "sub_attendance_types_attendanceTypeId_fkey" FOREIGN KEY ("attendanceTypeId") REFERENCES "attendance_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "punishment_records" ADD CONSTRAINT "punishment_records_punishment_type_id_fkey" FOREIGN KEY ("punishment_type_id") REFERENCES "punishment_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldier_social_records" ADD CONSTRAINT "soldier_social_records_social_status_type_id_fkey" FOREIGN KEY ("social_status_type_id") REFERENCES "social_status_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldier_social_records" ADD CONSTRAINT "soldier_social_records_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RenameIndex
ALTER INDEX "supply_distributions_supply_item_id_distributed_distributed_at_" RENAME TO "supply_distributions_supply_item_id_distributed_distributed_idx";
