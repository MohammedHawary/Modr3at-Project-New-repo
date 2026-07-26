-- DropForeignKey
ALTER TABLE "literacy_enrollments" DROP CONSTRAINT "literacy_enrollments_soldier_id_fkey";

-- AddForeignKey
ALTER TABLE "literacy_enrollments" ADD CONSTRAINT "literacy_enrollments_soldier_id_fkey" FOREIGN KEY ("soldier_id") REFERENCES "soldiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
