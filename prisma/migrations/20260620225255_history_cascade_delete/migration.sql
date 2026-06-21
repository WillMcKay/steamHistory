-- DropForeignKey
ALTER TABLE "AvatarHistory" DROP CONSTRAINT "AvatarHistory_steamId_fkey";

-- DropForeignKey
ALTER TABLE "NameHistory" DROP CONSTRAINT "NameHistory_steamId_fkey";

-- AddForeignKey
ALTER TABLE "NameHistory" ADD CONSTRAINT "NameHistory_steamId_fkey" FOREIGN KEY ("steamId") REFERENCES "Player"("steamId") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AvatarHistory" ADD CONSTRAINT "AvatarHistory_steamId_fkey" FOREIGN KEY ("steamId") REFERENCES "Player"("steamId") ON DELETE CASCADE ON UPDATE CASCADE;

