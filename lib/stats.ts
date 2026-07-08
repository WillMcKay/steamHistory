import { unstable_cache } from "next/cache";
import { prisma } from "./prisma";

export type HomeStats = {
  indexedPlayers: number;
};

// One count query per 5 minutes, shared by all requests.
const getHomeStatsCached = unstable_cache(
  async (): Promise<HomeStats> => {
    const indexedPlayers = await prisma.player.count();
    return { indexedPlayers };
  },
  ["home-stats"],
  { revalidate: 300 },
);

// Stats are decorative: any failure degrades to "no stat line", never an error page.
export async function getHomeStats(): Promise<HomeStats | null> {
  try {
    return await getHomeStatsCached();
  } catch {
    return null;
  }
}
