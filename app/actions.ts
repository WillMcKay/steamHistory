"use server";

import { redirect } from "next/navigation";
import { resolveToSteamId } from "@/lib/steam";

export type LookupState = { error: string | null };

export async function lookupPlayer(
  _prev: LookupState,
  formData: FormData,
): Promise<LookupState> {
  const input = String(formData.get("input") ?? "").trim();
  if (!input) return { error: "Enter a Steam ID, vanity name, or profile URL." };

  let steamId: string | null;
  try {
    steamId = await resolveToSteamId(input);
  } catch {
    return { error: "Steam lookup failed. Try again in a moment." };
  }
  if (!steamId) return { error: "Couldn't resolve that to a Steam profile." };

  redirect(`/${steamId}`);
}
