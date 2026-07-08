import { NextResponse } from "next/server";
import { getPlayers, PAGE_SIZE } from "@/lib/players";

export const dynamic = "force-dynamic";

const MAX_SKIP = 10_000;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const skipParam = searchParams.get("skip") ?? "0";
  const skip = Number(skipParam);
  if (!Number.isInteger(skip) || skip < 0 || skip > MAX_SKIP) {
    return NextResponse.json({ error: "invalid skip" }, { status: 400 });
  }

  const tag = searchParams.get("tag") ?? undefined;

  const players = await getPlayers({ skip, take: PAGE_SIZE, tag });

  return NextResponse.json(players, {
    headers: {
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
    },
  });
}
