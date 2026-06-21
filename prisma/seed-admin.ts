import { prisma } from "../lib/prisma";

async function main() {
  const ids = (process.env.ADMIN_STEAM_IDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (ids.length === 0) {
    console.log("No ADMIN_STEAM_IDS set. Nothing to do.");
    return;
  }
  const result = await prisma.user.updateMany({
    where: { steamId: { in: ids } },
    data: { role: "admin" },
  });
  console.log(`Promoted ${result.count} user(s) to admin.`);
}

main().finally(() => process.exit(0));
