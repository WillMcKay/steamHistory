import { prisma } from "./prisma";
import {
  fetchSummaries,
  fetchSteamLevel,
  fetchBans,
  neighborIds,
  medianCreationDate,
  type SteamSummary,
  type SteamBans,
} from "./steam";
import { PAGE_SIZE, type PlayerCardData } from "./players-shared";

export { PAGE_SIZE, type PlayerCardData };

export const REFRESH_INTERVAL_MS = 24 * 60 * 60 * 1000; // 24h rolling cycle

export const FORCE_REFRESH_COOLDOWN_MS = 6 * 60 * 60 * 1000;

export function isOnForceRefreshCooldown(lastCheckedAt: Date | null): boolean {
  return (
    lastCheckedAt != null &&
    Date.now() - lastCheckedAt.getTime() < FORCE_REFRESH_COOLDOWN_MS
  );
}

export const CLAIM_LEASE_MS = 10 * 60 * 1000;

export async function getPlayers({
  skip = 0,
  take = PAGE_SIZE,
  tag,
}: {
  skip?: number;
  take?: number;
  tag?: string;
}): Promise<PlayerCardData[]> {
  const players = await prisma.player.findMany({
    where: {
      lastCheckedAt: { not: null }, // only indexed players
      ...(tag ? { tags: { some: { tag: { slug: tag } } } } : {}),
    },
    orderBy: [{ viewCount: "desc" }, { steamId: "asc" }],
    skip,
    take,
    include: {
      tags: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
      _count: { select: { votes: true } },
    },
  });

  return players.map((p) => ({
    steamId: p.steamId,
    personaName: p.personaName,
    avatarUrl: p.avatarUrl,
    viewCount: p.viewCount,
    voteCount: p._count.votes,
    tags: p.tags.map((pt) => ({
      id: pt.tag.id,
      name: pt.tag.name,
      color: pt.tag.color,
    })),
  }));
}

/** Page header data: player + vote count + tags, without history rows. */
export function getPlayerCore(steamId: string) {
  return prisma.player.findUnique({
    where: { steamId },
    include: {
      _count: { select: { votes: true } },
      tags: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
    },
  });
}

/** Full profile for the public API: recent history, votes, tags. */
export function getPlayerWithHistory(steamId: string) {
  return prisma.player.findUnique({
    where: { steamId },
    include: {
      nameHistory: { orderBy: { recordedAt: "desc" }, take: 50 },
      avatarHistory: { orderBy: { recordedAt: "desc" }, take: 50 },
      _count: { select: { votes: true } },
      tags: { include: { tag: true }, orderBy: { tag: { name: "asc" } } },
    },
  });
}

function nextCheck(from = Date.now()): Date {
  return new Date(from + REFRESH_INTERVAL_MS);
}

export async function submitPlayer(steamId: string, addedByUserId: string) {
  return prisma.player.upsert({
    where: { steamId },
    create: { steamId, addedByUserId, nextCheckAt: new Date() },
    update: {},
  });
}

export async function indexPlayer(steamId: string) {
  const neighbors = neighborIds(steamId);
  const [summaries, level, bans] = await Promise.all([
    fetchSummaries([steamId, ...neighbors]),
    fetchSteamLevel(steamId),
    fetchBans([steamId]).catch(() => new Map<string, SteamBans>()),
  ]);
  const summary = summaries.get(steamId) ?? null;
  const now = new Date();

  if (!summary) {
    await prisma.player.update({
      where: { steamId },
      data: { lastCheckedAt: now, nextCheckAt: nextCheck(now.getTime()) },
    });
    return null;
  }

  const result = await applySummary(steamId, summary, now);

  const needsEstimate =
    summary.timeCreated == null && result.player?.accountCreatedAt == null;
  const estimate = needsEstimate
    ? medianCreationDate(
      neighbors.flatMap((id) => summaries.get(id) ?? []),
    )
    : null;
  const ban = bans.get(steamId);

  const extras = {
    ...(level != null
      ? { steamLevel: level }
      : summary.visibility !== 3
        ? { steamLevel: null }
        : {}),
    ...(estimate ? { accountCreatedAt: estimate, accountAgeEstimated: true } : {}),
    ...(ban ? { gameBans: ban.gameBans, vacBans: ban.vacBans } : {}),
  };
  if (Object.keys(extras).length > 0) {
    await prisma.player.update({ where: { steamId }, data: extras });
  }

  return result;
}

export async function applySummary(
  steamId: string,
  summary: SteamSummary,
  now = new Date(),
) {
  const existing = await prisma.player.findUnique({ where: { steamId } });

  const nameChanged =
    existing?.personaName != null && existing.personaName !== summary.personaName;
  const avatarChanged =
    existing?.avatarHash != null && existing.avatarHash !== summary.avatarHash;

  await prisma.$transaction([
    prisma.player.update({
      where: { steamId },
      data: {
        personaName: summary.personaName,
        avatarHash: summary.avatarHash,
        avatarUrl: summary.avatarUrl,
        profileUrl: summary.profileUrl,
        visibility: summary.visibility,
        ...(summary.timeCreated != null
          ? {
            accountCreatedAt: new Date(summary.timeCreated * 1000),
            accountAgeEstimated: false,
          }
          : {}),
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

export async function claimDuePlayers(limit = 100): Promise<string[]> {
  const lease = new Date(Date.now() + CLAIM_LEASE_MS);
  const rows = await prisma.$queryRaw<{ steamId: string }[]>`
    UPDATE "Player"
    SET "nextCheckAt" = ${lease}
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

export async function refreshBatch(steamIds: string[]) {
  const [summaries, bans] = await Promise.all([
    fetchSummaries(steamIds),
    fetchBans(steamIds).catch(() => new Map<string, SteamBans>()),
  ]);
  const now = new Date();

  const existing = await prisma.player.findMany({
    where: { steamId: { in: steamIds } },
  });
  const existingById = new Map(existing.map((p) => [p.steamId, p]));

  const ops = [];
  const missed: string[] = [];
  const results: { steamId: string; changed: boolean; visible: boolean }[] = [];

  for (const id of steamIds) {
    const summary = summaries.get(id);
    if (!summary) {
      missed.push(id);
      results.push({ steamId: id, changed: false, visible: false });
      continue;
    }

    const prev = existingById.get(id);
    const nameChanged =
      prev?.personaName != null && prev.personaName !== summary.personaName;
    const avatarChanged =
      prev?.avatarHash != null && prev.avatarHash !== summary.avatarHash;
    const ban = bans.get(id);

    ops.push(
      prisma.player.update({
        where: { steamId: id },
        data: {
          personaName: summary.personaName,
          avatarHash: summary.avatarHash,
          avatarUrl: summary.avatarUrl,
          profileUrl: summary.profileUrl,
          visibility: summary.visibility,
          ...(summary.timeCreated != null
            ? {
              accountCreatedAt: new Date(summary.timeCreated * 1000),
              accountAgeEstimated: false,
            }
            : {}),
          ...(ban ? { gameBans: ban.gameBans, vacBans: ban.vacBans } : {}),
          lastCheckedAt: now,
          nextCheckAt: nextCheck(now.getTime()),
        },
      }),
    );
    if (nameChanged) {
      ops.push(
        prisma.nameHistory.create({
          data: { steamId: id, personaName: summary.personaName, recordedAt: now },
        }),
      );
    }
    if (avatarChanged) {
      ops.push(
        prisma.avatarHistory.create({
          data: { steamId: id, avatarHash: summary.avatarHash, recordedAt: now },
        }),
      );
    }
    results.push({
      steamId: id,
      changed: nameChanged || avatarChanged,
      visible: true,
    });
  }

  if (missed.length > 0) {
    // Steam omitted these ids (deleted/invalid accounts). Push them a full
    // cycle out so the short claim lease doesn't re-claim them every tick.
    ops.push(
      prisma.player.updateMany({
        where: { steamId: { in: missed } },
        data: { nextCheckAt: nextCheck(now.getTime()) },
      }),
    );
  }

  if (ops.length > 0) await prisma.$transaction(ops);
  return results;
}
