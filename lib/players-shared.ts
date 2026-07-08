// Client-safe player constants + types. No prisma import, so this is safe to
// pull into client components (lib/players imports prisma → not bundle-safe).

/** How many players the /players grid loads per page. */
export const PAGE_SIZE = 20;

/** Steam CDN URL for an avatar hash (history rows only store the hash). */
export function avatarUrlFromHash(hash: string): string {
  return `https://avatars.steamstatic.com/${hash}_full.jpg`;
}

/** History slice of GET /api/players/[id] as the client receives it (dates are ISO strings). */
export type PlayerHistoryData = {
  nameHistory: { personaName: string; recordedAt: string }[];
  avatarHistory: { avatarHash: string; recordedAt: string }[];
};

/** Flat, serializable shape rendered by the player card + grid. */
export type PlayerCardData = {
  steamId: string;
  personaName: string | null;
  avatarUrl: string | null;
  viewCount: number;
  voteCount: number;
  tags: { id: string; name: string; color: string }[];
};
