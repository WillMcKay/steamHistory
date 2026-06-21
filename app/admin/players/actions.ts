"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { indexPlayer } from "@/lib/players";

const STEAMID64 = /^\d{17}$/;

export async function reindexPlayer(steamId: string) {
  await requireAdmin();
  if (!STEAMID64.test(steamId)) throw new Error("Invalid steamId");
  await indexPlayer(steamId);
  revalidatePath("/admin/players");
}

export async function deletePlayer(steamId: string) {
  await requireAdmin();
  if (!STEAMID64.test(steamId)) throw new Error("Invalid steamId");
  await prisma.player.delete({ where: { steamId } });
  revalidatePath("/admin/players");
}
