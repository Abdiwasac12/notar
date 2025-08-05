-- CreateEnum
CREATE TYPE "AgreementStatus" AS ENUM ('APPROVED', 'IN_PROGRESS', 'ACTIVE', 'COMPLETED', 'CANCELLED');

-- AlterTable
ALTER TABLE "Agreement" ADD COLUMN     "status" "AgreementStatus" NOT NULL DEFAULT 'ACTIVE';
