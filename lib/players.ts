// Player domain logic: submission (stub creation) and indexing (Steam fetch +
// history). Shared by the submit action and the cron tick.
import { prisma } from "./prisma";
import { fetchSummary, fetchSummaries, type SteamSummary } from "./steam";

export const REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24h rolling cycle

function nextCheck(from = Date.now()): Date {
  return new Date(from + REFRESH_INTERVAL_MS);
}

/**
 * Record a submission. Upserts a stub Player keyed by steamId (dedupe), tagging
 * the submitter for audit. Re-submitting an already-tracked player is a no-op
 * beyond keeping the original submitter. Profile data is filled in by indexing.
 */
export async function submitPlayer(steamId: string, addedByUserId: string) {
  return prisma.player.upsert({
    where: { steamId },
    create: { steamId, addedByUserId, nextCheckAt: new Date() },
    update: {},
  });
}

/**
 * First-time index: fetch the Steam summary, populate the row, and write the
 * initial name/avatar history. Safe to call on an already-indexed player (it
 * will just behave like a refresh). Returns the updated row, or null if Steam
 * returned nothing (private/nonexistent) — the row is still marked checked.
 */
export async function indexPlayer(steamId: string) {
  const summary = await fetchSummary(steamId);
  const now = new Date();

  if (!summary) {
    // Private or unknown: mark checked so we don't hot-loop, retry next cycle.
    await prisma.player.update({
      where: { steamId },
      data: { lastCheckedAt: now, nextCheckAt: nextCheck(now.getTime()) },
    });
    return null;
  }

  return applySummary(steamId, summary, now);
}

/**
 * Diff a fetched summary against the stored row, write history only on real
 * changes, and bump the schedule. Used by both initial indexing and the cron
 * refresh. Returns whether anything changed.
 */
export async function applySummary(
  steamId: string,
  summary: SteamSummary,
  now = new Date(),
) {
  const existing = await prisma.player.findUnique({ where: { steamId } });

  const nameChanged = existing?.personaName !== summary.personaName;
  const avatarChanged = existing?.avatarHash !== summary.avatarHash;

  await prisma.$transaction([
    prisma.player.update({
      where: { steamId },
      data: {
        personaName: summary.personaName,
        avatarHash: summary.avatarHash,
        avatarUrl: summary.avatarUrl,
        profileUrl: summary.profileUrl,
        visibility: summary.visibility,
        lastCheckedAt: now,
        nextCheckAt: nextCheck(now.getTime()),
      },
    }),
    ...(nameChanged
      ? [
          prisma.nameHistory.create({
            data: { steamId, personaName: summary.personaName, recordedAt: now },
          }),
        ]
      : []),
    ...(avatarChanged
      ? [
          prisma.avatarHistory.create({
            data: { steamId, avatarHash: summary.avatarHash, recordedAt: now },
          }),
        ]
      : []),
  ]);

  return { player: existing, nameChanged, avatarChanged };
}

/**
 * Atomically claim up to `limit` due players: push their nextCheckAt forward in
 * the same statement so concurrent ticks skip them, and return their ids.
 * `FOR UPDATE SKIP LOCKED` makes this safe to run from overlapping cron hits.
 * Postgres is the queue — no Redis/BullMQ.
 */
export async function claimDuePlayers(limit = 100): Promise<string[]> {
  const rows = await prisma.$queryRaw<{ steamId: string }[]>`
    UPDATE "Player"
    SET "nextCheckAt" = now() + interval '24 hours'
    WHERE "steamId" IN (
      SELECT "steamId" FROM "Player"
      WHERE "nextCheckAt" <= now()
      ORDER BY "nextCheckAt" ASC
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING "steamId"
  `;
  return rows.map((r) => r.steamId);
}

/**
 * Refresh a claimed batch in one Steam request (<=100 ids). Diffs each result
 * and writes history only on real changes. Ids Steam omits (private/gone) keep
 * the nextCheckAt already bumped by claimDuePlayers.
 */
export async function refreshBatch(steamIds: string[]) {
  const summaries = await fetchSummaries(steamIds);
  const results: { steamId: string; changed: boolean; visible: boolean }[] = [];
  for (const id of steamIds) {
    const summary = summaries.get(id);
    if (!summary) {
      results.push({ steamId: id, changed: false, visible: false });
      continue;
    }
    const { nameChanged, avatarChanged } = await applySummary(id, summary);
    results.push({
      steamId: id,
      changed: nameChanged || avatarChanged,
      visible: true,
    });
  }
  return results;
}
