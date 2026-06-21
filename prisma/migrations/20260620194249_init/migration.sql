-- CreateTable
CREATE TABLE "Player" (
    "steamId" TEXT NOT NULL,
    "personaName" TEXT NOT NULL,
    "avatarHash" TEXT NOT NULL,
    "avatarUrl" TEXT NOT NULL,
    "profileUrl" TEXT NOT NULL,
    "visibility" INTEGER NOT NULL,
    "lastCheckedAt" TIMESTAMP(3),
    "nextCheckAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "addedByUserId" TEXT,

    CONSTRAINT "Player_pkey" PRIMARY KEY ("steamId")
);

-- CreateTable
CREATE TABLE "NameHistory" (
    "id" TEXT NOT NULL,
    "steamId" TEXT NOT NULL,
    "personaName" TEXT NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "NameHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AvatarHistory" (
    "id" TEXT NOT NULL,
    "steamId" TEXT NOT NULL,
    "avatarHash" TEXT NOT NULL,
    "recordedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AvatarHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Player_nextCheckAt_idx" ON "Player"("nextCheckAt");

-- CreateIndex
CREATE INDEX "NameHistory_steamId_recordedAt_idx" ON "NameHistory"("steamId", "recordedAt");

-- CreateIndex
CREATE INDEX "AvatarHistory_steamId_recordedAt_idx" ON "AvatarHistory"("steamId", "recordedAt");

-- AddForeignKey
ALTER TABLE "NameHistory" ADD CONSTRAINT "NameHistory_steamId_fkey" FOREIGN KEY ("steamId") REFERENCES "Player"("steamId") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AvatarHistory" ADD CONSTRAINT "AvatarHistory_steamId_fkey" FOREIGN KEY ("steamId") REFERENCES "Player"("steamId") ON DELETE RESTRICT ON UPDATE CASCADE;
