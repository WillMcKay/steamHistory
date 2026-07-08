"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function toggleVote(formData: FormData) {
  const steamId = String(formData.get("steamId") ?? "");
  if (!/^\d{17}$/.test(steamId)) redirect("/");

  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect(`/api/auth/steam/login?callbackURL=/${steamId}`);

  const userId = session.user.id;
  const existing = await prisma.vote.findUnique({
    where: { userId_steamId: { userId, steamId } },
  });

  if (existing) {
    await prisma.vote.delete({ where: { id: existing.id } });
  } else {
    await prisma.vote.create({ data: { userId, steamId } });
  }

  revalidatePath(`/${steamId}`);
}
