import { NextResponse } from "next/server";
import { getPlayerWithHistory } from "@/lib/players";

export const dynamic = "force-dynamic";

const STEAMID64 = /^\d{17}$/;

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!STEAMID64.test(id)) {
    return NextResponse.json({ error: "invalid steam id" }, { status: 400 });
  }

  const player = await getPlayerWithHistory(id);
  if (!player || player.lastCheckedAt == null) {
    return NextResponse.json({ error: "not found" }, { status: 404 });
  }
  const body = {
    steamId: player.steamId,
    personaName: player.personaName,
    avatarUrl: player.avatarUrl,
    profileUrl: player.profileUrl,
    visibility: player.visibility,
    createdAt: player.createdAt,
    lastCheckedAt: player.lastCheckedAt,
    viewCount: player.viewCount,
    votes: player._count.votes,
    tags: player.tags.map((pt) => ({
      name: pt.tag.name,
      slug: pt.tag.slug,
      color: pt.tag.color,
    })),
    nameHistory: player.nameHistory.map((n) => ({
      personaName: n.personaName,
      recordedAt: n.recordedAt,
    })),
    avatarHistory: player.avatarHistory.map((a) => ({
      avatarHash: a.avatarHash,
      recordedAt: a.recordedAt,
    })),
  };

  return NextResponse.json(body, {
    headers: {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
    },
  });
}
