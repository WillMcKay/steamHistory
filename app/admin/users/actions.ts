"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function assertNotLastAdmin(userId: string) {
  const admins = await prisma.user.count({ where: { role: "admin" } });
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });
  if (target?.role === "admin" && admins <= 1) {
    throw new Error("Cannot remove the last remaining admin");
  }
}

export async function setUserRole(userId: string, role: "admin" | "user") {
  const me = await requireAdmin();
  if (userId === me.id) throw new Error("You cannot change your own role");
  if (role === "user") await assertNotLastAdmin(userId);
  await auth.api.setRole({ body: { userId, role }, headers: await headers() });
  revalidatePath("/admin/users");
}

export async function banUser(userId: string, banReason: string, banDays: number) {
  const me = await requireAdmin();
  if (userId === me.id) throw new Error("You cannot ban yourself");
  await assertNotLastAdmin(userId);
  await auth.api.banUser({
    body: {
      userId,
      banReason: banReason.trim() || undefined,
      banExpiresIn: banDays > 0 ? banDays * 24 * 60 * 60 : undefined,
    },
    headers: await headers(),
  });
  revalidatePath("/admin/users");
}

export async function unbanUser(userId: string) {
  await requireAdmin();
  await auth.api.unbanUser({ body: { userId }, headers: await headers() });
  revalidatePath("/admin/users");
}

export async function removeUser(userId: string) {
  const me = await requireAdmin();
  if (userId === me.id) throw new Error("You cannot delete yourself");
  await assertNotLastAdmin(userId);
  await auth.api.removeUser({ body: { userId }, headers: await headers() });
  revalidatePath("/admin/users");
}
