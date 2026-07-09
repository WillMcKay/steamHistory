-- AlterTable
ALTER TABLE "Player" ADD COLUMN     "accountAgeEstimated" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "accountCreatedAt" TIMESTAMP(3);
