import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { DiscordConnection } from "./connections";
import { IconApplicationsOutline24 } from "nucleo-core-outline-24";

export default async function SettingsPage() {
  const hdrs = await headers();
  const session = await auth.api.getSession({ headers: hdrs });
  if (!session) redirect("/api/auth/steam/login?callbackURL=/settings");

  const accounts = await auth.api.listUserAccounts({ headers: hdrs });
  const discordConnected = accounts.some((a) => a.providerId === "discord");

  const user = session.user as typeof session.user & { steamId?: string | null };
  const steamId = user.steamId;

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <h1 className="text-xl font-semibold">Settings</h1>

      <div className="mt-4 flex items-center gap-3">
        {user.image && (
          <Image
            src={user.image}
            alt={user.name}
            width={48}
            height={48}
            className="rounded"
          />
        )}
        <div>
          <div className="font-medium">{user.name}</div>
          <div className="text-sm text-zinc-500">SteamID {steamId}</div>
          {steamId && (
            <Link href={`/${steamId}`} className="text-sm text-blue-600 hover:underline">
              View public profile ↗
            </Link>
          )}
        </div>
      </div>

      <section className="mt-10">
        <h2 className="flex items-center gap-1 mb-3 text-sm font-medium uppercase tracking-wide text-zinc-500">
          <IconApplicationsOutline24 size={16} />
          Connections
        </h2>
        <div className="max-w-md">
          <DiscordConnection connected={discordConnected} />
        </div>
      </section>
    </main>
  );
}
