import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { UserRowActions } from "./row-actions";

const PAGE_SIZE = 25;

export default async function AdminUsers(props: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page: pageStr = "1" } = await props.searchParams;
  const page = Math.max(1, Number(pageStr) || 1);

  const session = await auth.api.getSession({ headers: await headers() });
  const myId = session!.user.id;

  const where = q
    ? {
        OR: [
          { name: { contains: q, mode: "insensitive" as const } },
          { email: { contains: q, mode: "insensitive" as const } },
          { steamId: { contains: q } },
        ],
      }
    : {};

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { votes: true, submissions: true } } },
    }),
    prisma.user.count({ where }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div>
      <h1 className="mb-6 text-2xl font-semibold">Users</h1>

      <form className="mb-4 flex gap-2" action="/admin/users">
        <Input name="q" defaultValue={q} placeholder="Search name, email, steamId" className="max-w-xs" />
        <Button type="submit" variant="outline">Search</Button>
      </form>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Name</TableHead>
            <TableHead>SteamID</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Votes</TableHead>
            <TableHead className="text-right">Subs</TableHead>
            <TableHead className="w-0" />
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((u) => (
            <TableRow key={u.id}>
              <TableCell className="font-medium">{u.name}</TableCell>
              <TableCell className="font-mono text-xs text-muted-foreground">
                {u.steamId ?? "—"}
              </TableCell>
              <TableCell>
                <Badge variant={u.role === "admin" ? "default" : "secondary"}>
                  {u.role ?? "user"}
                </Badge>
              </TableCell>
              <TableCell>
                {u.banned ? (
                  <Badge variant="destructive">Banned</Badge>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-right tabular-nums">{u._count.votes}</TableCell>
              <TableCell className="text-right tabular-nums">{u._count.submissions}</TableCell>
              <TableCell>
                <UserRowActions
                  userId={u.id}
                  name={u.name}
                  role={u.role ?? "user"}
                  banned={u.banned ?? false}
                  isSelf={u.id === myId}
                />
              </TableCell>
            </TableRow>
          ))}
          {users.length === 0 && (
            <TableRow>
              <TableCell colSpan={7} className="text-center text-muted-foreground">
                No users found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <div className="mt-4 flex items-center justify-between text-sm text-muted-foreground">
        <span>{total} total</span>
        <div className="flex gap-2">
          {page > 1 && (
            <a href={`/admin/users?q=${encodeURIComponent(q)}&page=${page - 1}`}>
              <Button variant="outline" size="sm">Prev</Button>
            </a>
          )}
          <span className="px-2 py-1.5">Page {page} / {pages}</span>
          {page < pages && (
            <a href={`/admin/users?q=${encodeURIComponent(q)}&page=${page + 1}`}>
              <Button variant="outline" size="sm">Next</Button>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
