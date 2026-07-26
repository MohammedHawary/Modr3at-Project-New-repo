-- CreateEnum
CREATE TYPE "Qualification" AS ENUM ('عالي', 'فوق المتوسط', 'متوسط', 'عاده');

-- AlterTable
ALTER TABLE "soldiers" ADD COLUMN     "qualification" "Qualification" NOT NULL DEFAULT 'عاده';
