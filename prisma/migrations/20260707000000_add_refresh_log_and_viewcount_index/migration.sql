-- CreateTable
CREATE TABLE "RefreshLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "steamId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RefreshLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RefreshLog_userId_createdAt_idx" ON "RefreshLog"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "Player_viewCount_steamId_idx" ON "Player"("viewCount" DESC, "steamId");

-- AddForeignKey
ALTER TABLE "RefreshLog" ADD CONSTRAINT "RefreshLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
