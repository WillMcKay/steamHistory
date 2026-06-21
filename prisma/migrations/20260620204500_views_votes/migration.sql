-- AlterTable
ALTER TABLE "Player" ADD COLUMN     "viewCount" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Vote" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "steamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Vote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Vote_steamId_idx" ON "Vote"("steamId");

-- CreateIndex
CREATE UNIQUE INDEX "Vote_userId_steamId_key" ON "Vote"("userId", "steamId");

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Vote" ADD CONSTRAINT "Vote_steamId_fkey" FOREIGN KEY ("steamId") REFERENCES "Player"("steamId") ON DELETE CASCADE ON UPDATE CASCADE;
