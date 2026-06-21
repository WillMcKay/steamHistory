import Link from "next/link";
import { requireAdmin } from "@/lib/admin";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireAdmin();

  return (
    <div className="mx-auto flex max-w-6xl gap-8 px-6 py-10">
      <aside className="w-44 shrink-0">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
          Admin
        </h2>
        <nav className="flex flex-col gap-1 text-sm">
          <Link href="/admin" className="rounded-md px-2 py-1.5 hover:bg-muted">
            Overview
          </Link>
          <Link href="/admin/players" className="rounded-md px-2 py-1.5 hover:bg-muted">
            Players
          </Link>
          <Link href="/admin/users" className="rounded-md px-2 py-1.5 hover:bg-muted">
            Users
          </Link>
        </nav>
      </aside>
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
