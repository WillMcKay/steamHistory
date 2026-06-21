import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PlayerRowActions } from "./row-actions";

const PAGE_SIZE = 25;

export default async function AdminPlayers(props: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page: pageStr = "1" } = await props.searchParams;
  const page = Math.max(1, Number(pageStr) || 1);

  const where = q
    ? {
        OR: [
          { personaName: { contains: q, mode: "insensitive" as const } },
          { steamId: { contains: q } },
        ],
      }
    : {};

  const [players, total, allTags] = await Promise.all([
    prisma.player.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: {
        _count: { select: { votes: true } },
        tags: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
      },
    }),
    prisma.player.count({ where }),
    prisma.tag.findMany({ orderBy: { name: "asc" } }),
  ]);
  const allTagNames = allTags.map((t) => t.name);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Players</h1>

      <form className="mb-4 flex gap-2" action="/admin/players">
        <Input name="q" defaultValue={q} placeholder="Search name or steamId" className="max-w-xs" />
        <Button type="submit" variant="outline">Search</Button>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>SteamID</TableHead>
            <TableHead className="text-right">Views</TableHead>
            <TableHead className="text-right">Votes</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="w-0" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {players.map((p) => (
            <TableRow key={p.steamId}>
              <TableCell className="font-medium">
                <Link href={`/${p.steamId}`} className="hover:underline">
                  {p.personaName ?? "Unknown"}
                </Link>
              </TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">{p.steamId}</TableCell>
              <TableCell className="text-right tabular-nums">{p.viewCount}</TableCell>
              <TableCell className="text-right tabular-nums">{p._count.votes}</TableCell>
              <TableCell className="text-sm text-muted-foreground">
                {p.createdAt.toLocaleDateString()}
              </TableCell>
              <TableCell>
                <PlayerRowActions
                  steamId={p.steamId}
                  name={p.personaName ?? "Unknown"}
                  tags={p.tags.map((pt) => ({
                    id: pt.tag.id,
                    name: pt.tag.name,
                    color: pt.tag.color,
                  }))}
                  allTagNames={allTagNames}
                />
              </TableCell>
            </TableRow>
          ))}
          {players.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} className="text-center text-muted-foreground">
                No players found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>{total} total</span>
        <div className="flex gap-2">
          {page > 1 && (
            <Link href={`/admin/players?q=${encodeURIComponent(q)}&page=${page - 1}`}>
              <Button variant="outline" size="sm">Prev</Button>
            </Link>
          )}
          <span className="px-2 py-1.5">Page {page} / {pages}</span>
          {page < pages && (
            <Link href={`/admin/players?q=${encodeURIComponent(q)}&page=${page + 1}`}>
              <Button variant="outline" size="sm">Next</Button>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
