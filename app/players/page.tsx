import { getPlayers } from "@/lib/players";
import { PlayersGrid } from "@/components/players-grid";

export const dynamic = "force-dynamic";

export default async function PlayersPage(props: {
  searchParams: Promise<{ tag?: string }>;
}) {
  const { tag } = await props.searchParams;

  const players = await getPlayers({ tag });

  return (
    <div className="min-h-screen">
      <main className="mx-auto max-w-5xl px-6 py-12">
        <h1 className="mb-6 text-lg font-medium">Players</h1>
        {/* key remounts the grid when the filter changes, resetting its state */}
        <PlayersGrid key={tag ?? "all"} initial={players} tag={tag} />
      </main>
    </div>
  );
}
