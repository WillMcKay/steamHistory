// Client-safe player constants + types. No prisma import, so this is safe to
// pull into client components (lib/players imports prisma → not bundle-safe).

/** How many players the /players grid loads per page. */
export const PAGE_SIZE = 20;

/** Flat, serializable shape rendered by the player card + grid. */
export type PlayerCardData = {
  steamId: string;
  personaName: string | null;
  avatarUrl: string | null;
  viewCount: number;
  voteCount: number;
  tags: { id: string; name: string; color: string }[];
};
