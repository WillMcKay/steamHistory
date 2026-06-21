import { prisma } from "@/lib/prisma";

export default async function AdminOverview() {
  const [players, users, votes, viewsAgg] = await Promise.all([
    prisma.player.count(),
    prisma.user.count(),
    prisma.vote.count(),
    prisma.player.aggregate({ _sum: { viewCount: true } }),
  ]);

  const cards = [
    { label: "Players", value: players },
    { label: "Users", value: users },
    { label: "Votes", value: votes },
    { label: "Total views", value: viewsAgg._sum.viewCount ?? 0 },
  ];

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Overview</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="rounded-lg border p-4">
            <div className="text-sm text-muted-foreground">{c.label}</div>
            <div className="mt-1 text-2xl font-semibold tabular-nums">{c.value}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
