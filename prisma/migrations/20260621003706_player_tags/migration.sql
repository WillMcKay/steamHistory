-- CreateTable
CREATE TABLE "Tag" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "color" TEXT NOT NULL DEFAULT 'zinc',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Tag_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlayerTag" (
    "steamId" TEXT NOT NULL,
    "tagId" TEXT NOT NULL,

    CONSTRAINT "PlayerTag_pkey" PRIMARY KEY ("steamId","tagId")
);

-- CreateIndex
CREATE UNIQUE INDEX "Tag_slug_key" ON "Tag"("slug");

-- CreateIndex
CREATE INDEX "PlayerTag_tagId_idx" ON "PlayerTag"("tagId");

-- AddForeignKey
ALTER TABLE "PlayerTag" ADD CONSTRAINT "PlayerTag_steamId_fkey" FOREIGN KEY ("steamId") REFERENCES "Player"("steamId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlayerTag" ADD CONSTRAINT "PlayerTag_tagId_fkey" FOREIGN KEY ("tagId") REFERENCES "Tag"("id") ON DELETE CASCADE ON UPDATE CASCADE;

