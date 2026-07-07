import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { headers } from "next/headers";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { submitPlayer, indexPlayer, isOnForceRefreshCooldown } from "@/lib/players";
import { avatarUrlFromHash } from "@/lib/players-shared";
import { UpvoteButton } from "./upvote-button";
import { RefreshButton } from "./refresh-button";
import { BackButton } from "@/components/back-button";
import { TagChip } from "@/components/tag-chip";
import { IconEyeOutline24, IconChevronUp2Outline24, IconCalendarOutline24 } from "nucleo-core-outline-24";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const STEAMID64 = /^\d{17}$/;

function playerWithHistory(steamId: string) {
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

export default async function PlayerPage(props: PageProps<"/[id]">) {
  const { id } = await props.params;
  if (!STEAMID64.test(id)) notFound();

  const headerList = await headers();
  const session = await auth.api.getSession({ headers: headerList });
  let player = await playerWithHistory(id);


  if (player?.lastCheckedAt == null) {
    if (!session) {
      return (
        <main className="mx-auto max-w-2xl px-6 py-16">
          <h1 className="text-xl font-semibold">Player not indexed yet</h1>
          <p className="mt-1 text-zinc-500">SteamID {id}</p>
          <p className="mt-4 text-sm text-zinc-600 dark:text-zinc-400">
            This player isn&apos;t being tracked yet. Indexing fetches their
            current profile from Steam and starts recording changes.
          </p>
          <Link
            href={`/login?redirect=/${id}`}
            className="mt-6 inline-block rounded-md bg-[#1b2838] px-4 py-2 text-sm text-white"
          >
            Log in to index
          </Link>
        </main>
      );
    }

    await submitPlayer(id, session.user.id);
    await indexPlayer(id);
    player = await playerWithHistory(id);
  }

  if (!player) notFound();

  if (headerList.get("x-fresh-view") === id) {
    after(async () => {
      await prisma.player.update({
        where: { steamId: id },
        data: { viewCount: { increment: 1 } },
      });
    });
  }

  const myVote = session
    ? await prisma.vote.findUnique({
      where: { userId_steamId: { userId: session.user.id, steamId: id } },
    })
    : null;
  const voted = myVote != null;
  const isPrivate = player.visibility != null && player.visibility !== 3;
  const p = player;

  return (
    <ViewTransition enter="slide-up" default="none">
      <main className="mx-auto px-6 py-12">
      <div className="mx-auto justify-between flex mb-6 max-w-4xl">
        <BackButton />

        <div className="flex items-center gap-2">
          <RefreshButton
            steamId={id}
            loggedIn={!!session}
            onCooldown={isOnForceRefreshCooldown(p.lastCheckedAt)}
          />
          <UpvoteButton steamId={id} voted={voted} loggedIn={!!session} />
        </div>
      </div>
      <div className="mx-auto max-w-2xl">
        <div className="flex items-center gap-4">
          {p.avatarUrl && (
            <ViewTransition name={`avatar-${id}`} share="morph">
              <Image
                src={p.avatarUrl}
                alt={p.personaName ?? id}
                width={96}
                height={96}
                className="rounded-md outline -outline-offset-1 outline-black/10 dark:outline-white/10"
              />
            </ViewTransition>
          )}
          <div>
            <a href={p.profileUrl ?? ""} target="_blank" rel="noreferrer" className="text-2xl font-semibold">
              {p.personaName ?? "Unknown"}
            </a>
            <div className="text-sm text-zinc-500">{id}</div>
            {isPrivate ? (
              <div className="text-sm text-amber-600">Private profile</div>
            ) : (
              <div className="text-sm text-green-600">Public profile</div>
            )}
            <div className="flex items-center gap-4 text-sm text-zinc-500">
              <div className="flex items-center gap-1">
                <IconEyeOutline24 size={12} />
                <span className="tabular-nums">{player.viewCount}</span> views
              </div>
              <div className="flex items-center gap-1">
                <IconChevronUp2Outline24 size={12} />
                <span className="tabular-nums">{player._count.votes}</span> upvotes
              </div>
              <div className="flex items-center gap-1">
                <IconCalendarOutline24 size={12} />
                {player.createdAt.toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </div>
            </div>
            {p.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.tags.map((pt) => (
                  <TagChip
                    key={pt.tag.id}
                    name={pt.tag.name}
                    color={pt.tag.color}
                    href={`/players?tag=${pt.tag.slug}`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>



        <Card className="mt-10">
          <CardHeader>
            <CardTitle>Name history</CardTitle>
          </CardHeader>
          <CardContent>
            {p.nameHistory.length === 0 ? (
              <p className="text-zinc-500">No changes recorded yet.</p>
            ) : (
              <ul className="space-y-1">
                {p.nameHistory.map((n) => (
                  <li key={n.id} className="text-sm">
                    {n.personaName}{" "}
                    <span className="text-zinc-500">
                      — {n.recordedAt.toLocaleString()}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Avatar history</CardTitle>
          </CardHeader>
          <CardContent>
            {p.avatarHistory.length === 0 ? (
              <p className="text-zinc-500">No changes recorded yet.</p>
            ) : (
              <ul className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {p.avatarHistory.map((a) => (
                  <li key={a.id} title={a.recordedAt.toLocaleString()}>
                    <Image
                      src={avatarUrlFromHash(a.avatarHash)}
                      alt={`Avatar from ${a.recordedAt.toLocaleDateString()}`}
                      width={184}
                      height={184}
                      className="w-full rounded-md outline -outline-offset-1 outline-black/10 dark:outline-white/10"
                    />
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
        </div>
      </main>
    </ViewTransition>
  );
}
