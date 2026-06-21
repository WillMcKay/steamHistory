"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/prisma";
import { indexPlayer } from "@/lib/players";
import { slugify } from "@/lib/tags";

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

export async function addPlayerTag(steamId: string, name: string, color: string) {
  await requireAdmin();
  if (!STEAMID64.test(steamId)) throw new Error("Invalid steamId");
  const trimmed = name.trim();
  if (!trimmed) throw new Error("Tag name required");
  const slug = slugify(trimmed);
  if (!slug) throw new Error("Tag name must contain letters or numbers");

  const tag = await prisma.tag.upsert({
    where: { slug },
    create: { name: trimmed, slug, color },
    update: {},
  });
  await prisma.playerTag.upsert({
    where: { steamId_tagId: { steamId, tagId: tag.id } },
    create: { steamId, tagId: tag.id },
    update: {},
  });

  revalidatePath("/admin/players");
  revalidatePath(`/${steamId}`);
  revalidatePath("/");
}

export async function removePlayerTag(steamId: string, tagId: string) {
  await requireAdmin();
  if (!STEAMID64.test(steamId)) throw new Error("Invalid steamId");
  await prisma.playerTag.delete({
    where: { steamId_tagId: { steamId, tagId } },
  });
  revalidatePath("/admin/players");
  revalidatePath(`/${steamId}`);
  revalidatePath("/");
}
