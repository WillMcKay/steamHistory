-- AlterTable
ALTER TABLE "user" ADD COLUMN     "steamId" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "user_steamId_key" ON "user"("steamId");
