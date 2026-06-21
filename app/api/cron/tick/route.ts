// Rolling refresh tick. Triggered by cron-job.org on a short interval (e.g. every
// minute). Each hit claims one batch of due players, refreshes them in a single
// Steam request, and revalidates any profile whose data changed. Pacing the
// trigger paces the throughput — no burst, no Redis/BullMQ.
import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { claimDuePlayers, refreshBatch } from "@/lib/players";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const BATCH = 100;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const provided = request.headers.get("authorization");
  if (!secret || provided !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const steamIds = await claimDuePlayers(BATCH);
  if (steamIds.length === 0) {
    return NextResponse.json({ claimed: 0, changed: 0 });
  }

  let changed = 0;
  try {
    const results = await refreshBatch(steamIds);
    for (const r of results) {
      if (r.changed) {
        changed++;
        revalidatePath(`/${r.steamId}`);
      }
    }
  } catch {
    // A Steam outage/429 hits the whole batch; they were already pushed forward
    // by the claim, so they retry next cycle. Surface a 502 so cron-job.org logs it.
    return NextResponse.json(
      { error: "steam refresh failed", claimed: steamIds.length },
      { status: 502 },
    );
  }

  return NextResponse.json({ claimed: steamIds.length, changed });
}
