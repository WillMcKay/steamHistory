"use server";

import { getPlayers, PAGE_SIZE, type PlayerCardData } from "@/lib/players";

/** Next page of players for the infinite-scroll grid. */
export async function loadMorePlayers(
  skip: number,
  tag?: string,
): Promise<PlayerCardData[]> {
  return getPlayers({ skip, take: PAGE_SIZE, tag });
}
