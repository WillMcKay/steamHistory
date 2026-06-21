import Image from "next/image";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { PlayerSearch } from "../components/search-player";
import { TagChip } from "@/components/tag-chip";

export const dynamic = "force-dynamic";

export default async function Home(props: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await props.searchParams;

  const [players, tags] = await Promise.all([
    prisma.player.findMany({
      where: {
        lastCheckedAt: { not: null }, // only indexed players
        ...(tag ? { tags: { some: { tag: { slug: tag } } } } : {}),
      },
      orderBy: { lastCheckedAt: "desc" },
      take: 60,
      include: { tags: { include: { tag: true }, orderBy: { tag: { name: "asc" } } } },
    }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <main className="mx-auto max-w-3xl px-6 py-12">
        <div className="mb-10">
          <h1 className="mb-2 text-lg font-medium">Look up a player</h1>
          <PlayerSearch />
        </div>

        <h2 className="mb-3 text-sm font-medium uppercase tracking-wide text-zinc-500">
          Tracked players
        </h2>
        {players.length === 0 ? (
          <p className="text-zinc-500">No players tracked yet.</p>
        ) : (
          <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {players.map((p) => (
              <li key={p.steamId}>
                <Link
                  href={`/${p.steamId}`}
                  className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3 transition-colors hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
                >
                  {p.avatarUrl && (
                    <Image
                      src={p.avatarUrl}
                      alt={p.personaName ?? p.steamId}
                      width={40}
                      height={40}
                      className="rounded"
                    />
                  )}
                  <div className="min-w-0">
                    <div className="truncate font-medium">
                      {p.personaName ?? "Unknown"}
                    </div>
                    <div className="truncate text-xs text-zinc-500">
                      {p.steamId}
                    </div>
                  </div>
                  {p.tags.length > 0 && (
                    <div className="ml-auto flex flex-wrap justify-end gap-1">
                      {p.tags.map((pt) => (
                        <TagChip key={pt.tag.id} name={pt.tag.name} color={pt.tag.color} />
                      ))}
                    </div>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
