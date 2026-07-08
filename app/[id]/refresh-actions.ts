"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { indexPlayer, FORCE_REFRESH_COOLDOWN_MS } from "@/lib/players";

// Per-user ceiling across all profiles, so one account can't burn the Steam
// API quota by iterating players. The per-player cooldown handles the rest.
const USER_HOURLY_LIMIT = 10;

export async function forceRefresh(formData: FormData) {
  const steamId = String(formData.get("steamId") ?? "");
  if (!/^\d{17}$/.test(steamId)) redirect("/");

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/api/auth/steam/login?callbackURL=/${steamId}`);

  const userId = session.user.id;
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);
  const recentRefreshes = await prisma.refreshLog.count({
    where: { userId, createdAt: { gt: hourAgo } },
  });

  if (recentRefreshes < USER_HOURLY_LIMIT) {
    // Atomic claim: bump lastCheckedAt only if the cooldown has expired, so
    // concurrent submits can't both pass a read-then-check and double-hit
    // Steam. indexPlayer overwrites lastCheckedAt with the real fetch time.
    const cutoff = new Date(Date.now() - FORCE_REFRESH_COOLDOWN_MS);
    const claimed = await prisma.player.updateMany({
      where: {
        steamId,
        OR: [{ lastCheckedAt: null }, { lastCheckedAt: { lt: cutoff } }],
      },
      data: { lastCheckedAt: new Date() },
    });

    if (claimed.count === 1) {
      await prisma.refreshLog.create({ data: { userId, steamId } });
      await indexPlayer(steamId);
    }
  }

  revalidatePath(`/${steamId}`);
}
