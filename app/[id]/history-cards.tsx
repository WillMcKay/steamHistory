"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { avatarUrlFromHash, type PlayerHistoryData } from "@/lib/players-shared";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type State =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: PlayerHistoryData };

/** Name + avatar history, loaded client-side from the public profile API. */
export function HistoryCards({ steamId }: { steamId: string }) {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/players/${steamId}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        return res.json();
      })
      .then((data: PlayerHistoryData) => setState({ status: "ready", data }))
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({ status: "error" });
      });
    return () => controller.abort();
  }, [steamId]);

  return (
    <>
      <Card className="mt-10">
        <CardHeader>
          <CardTitle>Name history</CardTitle>
        </CardHeader>
        <CardContent>
          {state.status === "loading" && <HistorySkeleton />}
          {state.status === "error" && (
            <p className="text-zinc-500">Couldn&apos;t load history.</p>
          )}
          {state.status === "ready" &&
            (state.data.nameHistory.length === 0 ? (
              <p className="text-zinc-500">No changes recorded yet.</p>
            ) : (
              <ul className="space-y-1">
                {state.data.nameHistory.map((n) => (
                  <li key={`${n.personaName}-${n.recordedAt}`} className="text-sm">
                    {n.personaName}{" "}
                    <span className="text-zinc-500">
                      — {new Date(n.recordedAt).toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            ))}
        </CardContent>
      </Card>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle>Avatar history</CardTitle>
        </CardHeader>
        <CardContent>
          {state.status === "loading" && <HistorySkeleton />}
          {state.status === "error" && (
            <p className="text-zinc-500">Couldn&apos;t load history.</p>
          )}
          {state.status === "ready" &&
            (state.data.avatarHistory.length === 0 ? (
              <p className="text-zinc-500">No changes recorded yet.</p>
            ) : (
              <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {state.data.avatarHistory.map((a) => (
                  <li
                    key={`${a.avatarHash}-${a.recordedAt}`}
                    title={new Date(a.recordedAt).toLocaleString()}
                  >
                    <Image
                      src={avatarUrlFromHash(a.avatarHash)}
                      alt={`Avatar from ${new Date(a.recordedAt).toLocaleDateString()}`}
                      width={184}
                      height={184}
                      className="w-full rounded-md outline -outline-offset-1 outline-black/10 dark:outline-white/10"
                    />
                  </li>
                ))}
              </ul>
            ))}
        </CardContent>
      </Card>
    </>
  );
}

function HistorySkeleton() {
  return (
    <div className="space-y-2" role="status" aria-label="Loading history">
      <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-4 w-1/2 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-4 w-3/5 animate-pulse rounded bg-zinc-200 dark:bg-zinc-800" />
    </div>
  );
}
