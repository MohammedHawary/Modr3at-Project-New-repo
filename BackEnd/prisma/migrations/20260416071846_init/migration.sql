-- CreateEnum
CREATE TYPE "UserType" AS ENUM ('SYSTEM', 'UNIT');

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'COMMANDER', 'OFFICER', 'VIEWER', 'PERSONNEL', 'MEDICAL', 'SECURITY', 'FITNESS', 'SUPPLIES', 'SHOOTING', 'LEADER', 'LEADER2', 'LITERACY', 'UNIT');

-- CreateEnum
CREATE TYPE "PhaseStatus" AS ENUM ('ACTIVE', 'ENDED');

-- CreateEnum
CREATE TYPE "AttendanceStatus" AS ENUM ('PRESENT', 'ABSENT', 'LEAVE', 'MISSION', 'HOSPITALIZED', 'DETACHED');

-- CreateEnum
CREATE TYPE "MaritalStatus" AS ENUM ('SINGLE', 'MARRIED', 'DIVORCED', 'WIDOWED');

-- CreateEnum
CREATE TYPE "Religion" AS ENUM ('MUSLIM', 'CHRISTIAN', 'JEWISH', 'OTHER');

-- CreateEnum
CREATE TYPE "EconomicStatus" AS ENUM ('LOW', 'MEDIUM', 'HIGH');

-- CreateEnum
CREATE TYPE "SubUnitType" AS ENUM ('PLATOON', 'COMPANY', 'BATTALION', 'BRIGADE', 'DIVISION', 'SPECIAL');

-- CreateEnum
CREATE TYPE "SecurityStatus" AS ENUM ('CLEAR', 'UNDER_REVIEW', 'RESTRICTED', 'CLEARED_WITH_NOTES');

-- CreateEnum
CREATE TYPE "PunishmentTypeEnum" AS ENUM ('WARNING', 'RESTRICTION', 'EXTRA_DUTY', 'DEMOTION', 'CONFINEMENT', 'OTHER_PUNISHMENT');

-- CreateEnum
CREATE TYPE "ClinicType" AS ENUM ('GENERAL_PRACTICE', 'DENTAL', 'ORTHOPEDIC', 'DERMATOLOGY', 'PSYCHIATRIC', 'SURGERY', 'EMERGENCY', 'SPECIALIST', 'OTHER_CLINIC');

-- CreateEnum
CREATE TYPE "LiteracyLevel" AS ENUM ('ILLITERATE', 'BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'LITERATE');

-- CreateEnum
CREATE TYPE "LiteracyEnrollmentStatus" AS ENUM ('ENROLLED', 'IN_PROGRESS', 'COMPLETED', 'DROPPED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "LiteracyStep" AS ENUM ('READING_BASICS', 'READING_INTERMEDIATE', 'READING_ADVANCED', 'WRITING_BASICS', 'WRITING_INTERMEDIATE', 'WRITING_ADVANCED', 'COMPREHENSION');

-- CreateTable
CREATE TABLE "users" (
    "id" SERIAL NOT NULL,
    "military_id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "UserRole" NOT NULL,
    "userType" "UserType" NOT NULL DEFAULT 'UNIT',
    "unit_id" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "jwt_version" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "units" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "commander" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sub_units" (
    "id" SERIAL NOT NULL,
    "unit_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "type" "SubUnitType" NOT NULL DEFAULT 'PLATOON',
    "commander" TEXT,
    "description" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sub_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "phases" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "year" TEXT NOT NULL,
    "status" "PhaseStatus" NOT NULL DEFAULT 'ACTIVE',
    "expected_count" INTEGER NOT NULL DEFAULT 0,
    "ended_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "phases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "barracks" (
    "id" SERIAL NOT NULL,
    "sub_unit_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 0,
    "broken_beds" INTEGER NOT NULL DEFAULT 0,
    "broken_lockers" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "barracks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bathrooms" (
    "id" SERIAL NOT NULL,
    "sub_unit_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "sinks_total" INTEGER NOT NULL DEFAULT 0,
    "sinks_broken" INTEGER NOT NULL DEFAULT 0,
    "toilets_total" INTEGER NOT NULL DEFAULT 0,
    "toilets_broken" INTEGER NOT NULL DEFAULT 0,
    "urinals_total" INTEGER NOT NULL DEFAULT 0,
    "urinals_broken" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bathrooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "custom_broken_items" (
    "id" SERIAL NOT NULL,
    "sub_unit_id" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "total" INTEGER NOT NULL DEFAULT 0,
    "broken" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "custom_broken_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "soldiers" (
    "id" SERIAL NOT NULL,
    "military_number" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "registry_number" TEXT NOT NULL DEFAULT '',
    "phase_id" INTEGER,
    "unit_id" INTEGER,
    "sub_unit_id" INTEGER,
    "barracks_id" INTEGER,
    "governorate" TEXT NOT NULL DEFAULT '',
    "marital_status" "MaritalStatus" NOT NULL DEFAULT 'SINGLE',
    "religion" "Religion" NOT NULL DEFAULT 'MUSLIM',
    "economic_status" "EconomicStatus",
    "specialization" TEXT NOT NULL DEFAULT '',
    "weapon" TEXT NOT NULL DEFAULT '',
    "attendance" "AttendanceStatus" DEFAULT 'PRESENT',
    "secondary_attendance" TEXT NOT NULL DEFAULT '',
    "arrival_date" TIMESTAMP(3),
    "transfer_date" TIMESTAMP(3),
    "transfer_unit" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "soldiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "attendance_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT '#000000',
    "affects_strength" BOOLEAN NOT NULL DEFAULT true,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "attendance_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "specializations" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "specializations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "weapons" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "weapons_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "transfer_units" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "transfer_units_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "fitness_tests" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "pull_ups" INTEGER NOT NULL DEFAULT 0,
    "pull_ups_percent" DOUBLE PRECISION,
    "push_ups" INTEGER NOT NULL DEFAULT 0,
    "push_ups_percent" DOUBLE PRECISION,
    "modified_push_ups" INTEGER NOT NULL DEFAULT 0,
    "modified_push_ups_percent" DOUBLE PRECISION,
    "sit_ups" INTEGER NOT NULL DEFAULT 0,
    "sit_ups_percent" DOUBLE PRECISION,
    "run_time_seconds" INTEGER NOT NULL DEFAULT 0,
    "run_percent" DOUBLE PRECISION,
    "overall_percent" DOUBLE PRECISION,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "fitness_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shooting_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "max_score" INTEGER NOT NULL DEFAULT 100,
    "score_ranges" JSONB NOT NULL,
    "is_training_authority" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shooting_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "shooting_tests" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "shooting_type_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "shooting_tests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_visits" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "clinic" "ClinicType" NOT NULL,
    "diagnosis" TEXT NOT NULL,
    "treatment" TEXT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "medical_visits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "medical_settings" (
    "id" SERIAL NOT NULL,
    "key" TEXT NOT NULL,
    "items" JSONB NOT NULL,

    CONSTRAINT "medical_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blood_donation_records" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blood_donation_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blood_donation_soldiers" (
    "id" SERIAL NOT NULL,
    "donation_id" INTEGER NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blood_donation_soldiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "serum_records" (
    "id" SERIAL NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "serum_type" TEXT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "serum_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "serum_soldiers" (
    "id" SERIAL NOT NULL,
    "serum_id" INTEGER NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "serum_soldiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "punishment_types" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "punishment_types_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "punishment_records" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "punishment_type" "PunishmentTypeEnum" NOT NULL,
    "reason" TEXT NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "punishment_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dismissal_records" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "scheduled_date" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "result" TEXT,
    "result_date" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dismissal_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "security_records" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "status" "SecurityStatus" NOT NULL,
    "notes" TEXT NOT NULL,
    "updated_by" TEXT,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "security_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "literacy_courses" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "literacy_courses_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "literacy_enrollments" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "course_id" INTEGER NOT NULL,
    "reading_level" "LiteracyLevel" NOT NULL DEFAULT 'ILLITERATE',
    "writing_level" "LiteracyLevel" NOT NULL DEFAULT 'ILLITERATE',
    "reading_writing_level" "LiteracyLevel" NOT NULL DEFAULT 'ILLITERATE',
    "status" "LiteracyEnrollmentStatus" NOT NULL DEFAULT 'ENROLLED',
    "enrolled_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "literacy_enrollments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "literacy_progress" (
    "id" SERIAL NOT NULL,
    "enrollment_id" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "step" "LiteracyStep" NOT NULL DEFAULT 'READING_BASICS',
    "score" INTEGER NOT NULL DEFAULT 0,
    "max_score" INTEGER NOT NULL DEFAULT 100,
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "literacy_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supply_items" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supply_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "supply_distributions" (
    "id" SERIAL NOT NULL,
    "soldier_id" INTEGER NOT NULL,
    "supply_item_id" INTEGER NOT NULL,
    "distributed" BOOLEAN NOT NULL DEFAULT false,
    "distributed_at" TIMESTAMP(3),
    "notes" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "supply_distributions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_content" (
    "id" SERIAL NOT NULL,
    "content" JSONB NOT NULL,

    CONSTRAINT "site_content_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "site_images" (
    "id" SERIAL NOT NULL,
    "images" JSONB NOT NULL,

    CONSTRAINT "site_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "theme_colors" (
    "id" SERIAL NOT NULL,
    "colors" JSONB NOT NULL,

    CONSTRAINT "theme_colors_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_military_id_key" ON "users"("military_id");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_userType_idx" ON "users"("userType");

-- CreateIndex
CREATE INDEX "users_unit_id_idx" ON "users"("unit_id");

-- CreateIndex
CREATE INDEX "users_military_id_idx" ON "users"("military_id");

-- CreateIndex
CREATE INDEX "users_username_idx" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "units_name_key" ON "units"("name");

-- CreateIndex
CREATE INDEX "sub_units_unit_id_idx" ON "sub_units"("unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "sub_units_unit_id_name_key" ON "sub_units"("unit_id", "name");

-- CreateIndex
CREATE INDEX "phases_year_idx" ON "phases"("year");

-- CreateIndex
CREATE INDEX "phases_status_idx" ON "phases"("status");

-- CreateIndex
CREATE UNIQUE INDEX "phases_name_year_key" ON "phases"("name", "year");

-- CreateIndex
CREATE INDEX "barracks_sub_unit_id_idx" ON "barracks"("sub_unit_id");

-- CreateIndex
CREATE INDEX "bathrooms_sub_unit_id_idx" ON "bathrooms"("sub_unit_id");

-- CreateIndex
CREATE INDEX "custom_broken_items_sub_unit_id_idx" ON "custom_broken_items"("sub_unit_id");

-- CreateIndex
CREATE UNIQUE INDEX "soldiers_military_number_key" ON "soldiers"("military_number");

-- CreateIndex
CREATE INDEX "soldiers_phase_id_idx" ON "soldiers"("phase_id");

-- CreateIndex
CREATE INDEX "soldiers_unit_id_idx" ON "soldiers"("unit_id");

-- CreateIndex
CREATE INDEX "soldiers_sub_unit_id_idx" ON "soldiers"("sub_unit_id");

-- CreateIndex
CREATE INDEX "soldiers_barracks_id_idx" ON "soldiers"("barracks_id");

-- CreateIndex
CREATE INDEX "soldiers_attendance_idx" ON "soldiers"("attendance");

-- CreateIndex
CREATE INDEX "soldiers_military_number_idx" ON "soldiers"("military_number");

-- CreateIndex
CREATE INDEX "soldiers_name_idx" ON "soldiers"("name");

-- CreateIndex
CREATE UNIQUE INDEX "attendance_types_name_key" ON "attendance_types"("name");

-- CreateIndex
CREATE UNIQUE INDEX "specializations_name_key" ON "specializations"("name");

-- CreateIndex
CREATE UNIQUE INDEX "weapons_name_key" ON "weapons"("name");

-- CreateIndex
CREATE UNIQUE INDEX "transfer_units_name_key" ON "transfer_units"("name");

-- CreateIndex
CREATE INDEX "fitness_tests_soldier_id_date_idx" ON "fitness_tests"("soldier_id", "date" DESC);

-- CreateIndex
CREATE INDEX "fitness_tests_date_idx" ON "fitness_tests"("date");

-- CreateIndex
CREATE INDEX "shooting_tests_soldier_id_date_idx" ON "shooting_tests"("soldier_id", "date" DESC);

-- CreateIndex
CREATE INDEX "shooting_tests_shooting_type_id_idx" ON "shooting_tests"("shooting_type_id");

-- CreateIndex
CREATE INDEX "shooting_tests_date_idx" ON "shooting_tests"("date");

-- CreateIndex
CREATE INDEX "medical_visits_soldier_id_date_idx" ON "medical_visits"("soldier_id", "date" DESC);

-- CreateIndex
CREATE INDEX "medical_visits_clinic_idx" ON "medical_visits"("clinic");

-- CreateIndex
CREATE INDEX "medical_visits_date_idx" ON "medical_visits"("date");

-- CreateIndex
CREATE UNIQUE INDEX "medical_settings_key_key" ON "medical_settings"("key");

-- CreateIndex
CREATE INDEX "blood_donation_records_date_idx" ON "blood_donation_records"("date");

-- CreateIndex
CREATE INDEX "blood_donation_soldiers_donation_id_idx" ON "blood_donation_soldiers"("donation_id");

-- CreateIndex
CREATE INDEX "blood_donation_soldiers_soldier_id_idx" ON "blood_donation_soldiers"("soldier_id");

-- CreateIndex
CREATE UNIQUE INDEX "blood_donation_soldiers_donation_id_soldier_id_key" ON "blood_donation_soldiers"("donation_id", "soldier_id");

-- CreateIndex
CREATE INDEX "serum_records_date_idx" ON "serum_records"("date");

-- CreateIndex
CREATE INDEX "serum_records_serum_type_idx" ON "serum_records"("serum_type");

-- CreateIndex
CREATE INDEX "serum_soldiers_serum_id_idx" ON "serum_soldiers"("serum_id");

-- CreateIndex
CREATE INDEX "serum_soldiers_soldier_id_idx" ON "serum_soldiers"("soldier_id");

-- CreateIndex
CREATE UNIQUE INDEX "serum_soldiers_serum_id_soldier_id_key" ON "serum_soldiers"("serum_id", "soldier_id");

-- CreateIndex
CREATE UNIQUE INDEX "punishment_types_name_key" ON "punishment_types"("name");

-- CreateIndex
CREATE INDEX "punishment_records_soldier_id_date_idx" ON "punishment_records"("soldier_id", "date" DESC);

-- CreateIndex
CREATE INDEX "punishment_records_date_idx" ON "punishment_records"("date");

-- CreateIndex
CREATE INDEX "dismissal_records_soldier_id_idx" ON "dismissal_records"("soldier_id");

-- CreateIndex
CREATE INDEX "dismissal_records_scheduled_date_idx" ON "dismissal_records"("scheduled_date");

-- CreateIndex
CREATE UNIQUE INDEX "security_records_soldier_id_key" ON "security_records"("soldier_id");

-- CreateIndex
CREATE INDEX "security_records_status_idx" ON "security_records"("status");

-- CreateIndex
CREATE INDEX "literacy_enrollments_soldier_id_idx" ON "literacy_enrollments"("soldier_id");

-- CreateIndex
CREATE INDEX "literacy_enrollments_course_id_idx" ON "literacy_enrollments"("course_id");

-- CreateIndex
CREATE INDEX "literacy_progress_enrollment_id_idx" ON "literacy_progress"("enrollment_id");

-- CreateIndex
CREATE INDEX "literacy_progress_date_idx" ON "literacy_progress"("date");

-- CreateIndex
CREATE UNIQUE INDEX "supply_items_name_key" ON "supply_items"("name");

-- CreateIndex
CREATE INDEX "supply_distributions_soldier_id_idx" ON "supply_distributions"("soldier_id");

-- CreateIndex
CREATE INDEX "supply_distributions_supply_item_id_idx" ON "supply_distributions"("supply_item_id");

-- CreateIndex
CREATE INDEX "supply_distributions_distributed_idx" ON "supply_distributions"("distributed");

-- CreateIndex
CREATE INDEX "supply_distributions_distributed_at_idx" ON "supply_distributions"("distributed_at");

-- AddForeignKey
ALTER TABLE "users" ADD CONSTRAINT "users_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sub_units" ADD CONSTRAINT "sub_units_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "barracks" ADD CONSTRAINT "barracks_sub_unit_id_fkey" FOREIGN KEY ("sub_unit_id") REFERENCES "sub_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bathrooms" ADD CONSTRAINT "bathrooms_sub_unit_id_fkey" FOREIGN KEY ("sub_unit_id") REFERENCES "sub_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "custom_broken_items" ADD CONSTRAINT "custom_broken_items_sub_unit_id_fkey" FOREIGN KEY ("sub_unit_id") REFERENCES "sub_units"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_phase_id_fkey" FOREIGN KEY ("phase_id") REFERENCES "phases"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_unit_id_fkey" FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_sub_unit_id_fkey" FOREIGN KEY ("sub_unit_id") REFERENCES "sub_units"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_barracks_id_fkey" FOREIGN KEY ("barracks_id") REFERENCES "barracks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fitness_tests" ADD CONSTRAINT "fitness_tests_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shooting_tests" ADD CONSTRAINT "shooting_tests_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shooting_tests" ADD CONSTRAINT "shooting_tests_shooting_type_id_fkey" FOREIGN KEY ("shooting_type_id") REFERENCES "shooting_types"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_visits" ADD CONSTRAINT "medical_visits_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blood_donation_soldiers" ADD CONSTRAINT "blood_donation_soldiers_donation_id_fkey" FOREIGN KEY ("donation_id") REFERENCES "blood_donation_records"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blood_donation_soldiers" ADD CONSTRAINT "blood_donation_soldiers_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serum_soldiers" ADD CONSTRAINT "serum_soldiers_serum_id_fkey" FOREIGN KEY ("serum_id") REFERENCES "serum_records"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serum_soldiers" ADD CONSTRAINT "serum_soldiers_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "punishment_records" ADD CONSTRAINT "punishment_records_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dismissal_records" ADD CONSTRAINT "dismissal_records_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "security_records" ADD CONSTRAINT "security_records_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "literacy_enrollments" ADD CONSTRAINT "literacy_enrollments_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "literacy_enrollments" ADD CONSTRAINT "literacy_enrollments_course_id_fkey" FOREIGN KEY ("course_id") REFERENCES "literacy_courses"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "literacy_progress" ADD CONSTRAINT "literacy_progress_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "literacy_enrollments"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supply_distributions" ADD CONSTRAINT "supply_distributions_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supply_distributions" ADD CONSTRAINT "supply_distributions_supply_item_id_fkey" FOREIGN KEY ("supply_item_id") REFERENCES "supply_items"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
