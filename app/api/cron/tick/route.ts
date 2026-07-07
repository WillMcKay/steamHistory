import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { timingSafeEqual } from "node:crypto";
import { claimDuePlayers, refreshBatch } from "@/lib/players";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const BATCH = 100;
const TIME_BUDGET_MS = 20_000;

function isAuthorized(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  const provided = request.headers.get("authorization");
  if (!secret || !provided) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(provided);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function GET(request: Request) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const started = Date.now();
  let claimed = 0;
  let changed = 0;
  let batches = 0;

  while (Date.now() - started < TIME_BUDGET_MS) {
    const steamIds = await claimDuePlayers(BATCH);
    if (steamIds.length === 0) break;
    claimed += steamIds.length;
    batches++;

    let results;
    try {
      results = await refreshBatch(steamIds);
    } catch {
      return NextResponse.json(
        { error: "steam refresh failed", claimed, changed, batches },
        { status: 502 },
      );
    }

    for (const r of results) {
      if (r.changed) {
        changed++;
        revalidatePath(`/${r.steamId}`);
      }
    }

    if (steamIds.length < BATCH) break;
  }

  return NextResponse.json({ claimed, changed, batches });
}
