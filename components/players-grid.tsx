"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { PlayerCard } from "@/components/player-card";
import { PAGE_SIZE, type PlayerCardData } from "@/lib/players-shared";

/**
 * Infinite-scroll grid. Server-renders the first page; loads subsequent pages
 * via a server action when the bottom sentinel scrolls into view.
 */
export function PlayersGrid({
  initial,
  tag,
}: {
  initial: PlayerCardData[];
  tag?: string;
}) {
  const [players, setPlayers] = useState(initial);
  const [hasMore, setHasMore] = useState(initial.length === PAGE_SIZE);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const loadMore = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ skip: String(players.length) });
      if (tag) params.set("tag", tag);
      const res = await fetch(`/api/players?${params}`);
      // Failed page load: stop scrolling rather than retry-looping the sentinel.
      const next: PlayerCardData[] = res.ok ? await res.json() : [];
      setPlayers((prev) => [...prev, ...next]);
      if (next.length < PAGE_SIZE) setHasMore(false);
    } finally {
      setLoading(false);
    }
  }, [players.length, tag]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) loadMore();
      },
      { rootMargin: "400px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, loadMore]);

  if (players.length === 0) {
    return <p className="text-zinc-500">No players found.</p>;
  }

  return (
    <>
      <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {players.map((p, i) => (
          <li
            key={p.steamId}
            className="rise-in-fast"
            style={
              // Stagger within each loaded batch, capped so late cards in a
              // batch don't wait long. i % PAGE_SIZE restarts the count for
              // every infinite-scroll batch.
              { "--stagger-index": Math.min(i % PAGE_SIZE, 11) } as CSSProperties
            }
          >
            <PlayerCard player={p} />
          </li>
        ))}
      </ul>
      {hasMore && (
        <div ref={sentinelRef} className="flex justify-center py-8">
          {loading && (
            <span className="pulse-dots inline-flex items-center gap-1.5" role="status" aria-label="Loading more players">
              <span className="size-1.5 rounded-full bg-zinc-400" />
              <span className="size-1.5 rounded-full bg-zinc-400" />
              <span className="size-1.5 rounded-full bg-zinc-400" />
            </span>
          )}
        </div>
      )}
    </>
  );
}
