-- DropForeignKey
ALTER TABLE "blood_donation_soldiers" DROP CONSTRAINT "blood_donation_soldiers_soldier_id_fkey";

-- DropForeignKey
ALTER TABLE "dismissal_records" DROP CONSTRAINT "dismissal_records_soldier_id_fkey";

-- DropForeignKey
ALTER TABLE "fitness_tests" DROP CONSTRAINT "fitness_tests_soldier_id_fkey";

-- DropForeignKey
ALTER TABLE "literacy_progress" DROP CONSTRAINT "literacy_progress_enrollment_id_fkey";

-- DropForeignKey
ALTER TABLE "medical_visits" DROP CONSTRAINT "medical_visits_soldier_id_fkey";

-- DropForeignKey
ALTER TABLE "punishment_records" DROP CONSTRAINT "punishment_records_soldier_id_fkey";

-- DropForeignKey
ALTER TABLE "security_records" DROP CONSTRAINT "security_records_soldier_id_fkey";

-- DropForeignKey
ALTER TABLE "serum_soldiers" DROP CONSTRAINT "serum_soldiers_soldier_id_fkey";

-- DropForeignKey
ALTER TABLE "shooting_tests" DROP CONSTRAINT "shooting_tests_soldier_id_fkey";

-- DropForeignKey
ALTER TABLE "soldiers" DROP CONSTRAINT "soldiers_phase_id_fkey";

-- DropForeignKey
ALTER TABLE "supply_distributions" DROP CONSTRAINT "supply_distributions_soldier_id_fkey";

-- AddForeignKey
ALTER TABLE "soldiers" ADD CONSTRAINT "soldiers_phase_id_fkey" FOREIGN KEY ("phase_id") REFERENCES "phases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "fitness_tests" ADD CONSTRAINT "fitness_tests_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "shooting_tests" ADD CONSTRAINT "shooting_tests_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "medical_visits" ADD CONSTRAINT "medical_visits_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blood_donation_soldiers" ADD CONSTRAINT "blood_donation_soldiers_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "serum_soldiers" ADD CONSTRAINT "serum_soldiers_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "punishment_records" ADD CONSTRAINT "punishment_records_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dismissal_records" ADD CONSTRAINT "dismissal_records_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "security_records" ADD CONSTRAINT "security_records_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "literacy_progress" ADD CONSTRAINT "literacy_progress_enrollment_id_fkey" FOREIGN KEY ("enrollment_id") REFERENCES "literacy_enrollments"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "supply_distributions" ADD CONSTRAINT "supply_distributions_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
