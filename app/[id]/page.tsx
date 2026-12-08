import { Suspense, ViewTransition } from "react";
import Image from "next/image";
import { headers } from "next/headers";
import { after } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import {
  submitPlayer,
  indexPlayer,
  isOnForceRefreshCooldown,
  getPlayerCore,
} from "@/lib/players";
import { UpvoteButton } from "./upvote-button";
import { RefreshButton } from "./refresh-button";
import { HistoryCards } from "./history-cards";
import { AccountAgeCard } from "./account-age-card";
import { SteamLevelCard } from "./steam-level-card";
import { BansCard } from "./bans-card";
import { ModelPreviewCard } from "./model-preview-card";
import { ProfileSkeleton } from "./loading";
import { BackButton } from "@/components/back-button";
import { TagChip } from "@/components/tag-chip";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { IconEyeOutline24, IconChevronUp2Outline24, IconCalendarOutline24 } from "nucleo-core-outline-24";

const STEAMID64 = /^\d{17}$/;

type Session = Awaited<ReturnType<typeof auth.api.getSession>>;
type PlayerCore = NonNullable<Awaited<ReturnType<typeof getPlayerCore>>>;

export default async function PlayerPage(props: PageProps<"/[id]">) {
  const { id } = await props.params;
  if (!STEAMID64.test(id)) notFound();

  const headerList = await headers();
  const session = await auth.api.getSession({ headers: headerList });
  const player = await getPlayerCore(id);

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
          <a
            href={`/api/auth/steam/login?callbackURL=/${id}`}
            className="mt-6 inline-block rounded-md bg-[#1b2838] px-4 py-2 text-sm text-white"
          >
            Log in to index
          </a>
        </main>
      );
    }

    // Streams: the message shows only while the Steam fetch actually runs.
    return (
      <Suspense fallback={<ProfileSkeleton message="Indexing player from Steam…" />}>
        <IndexThenProfile id={id} userId={session.user.id} session={session} freshView={headerList.get("x-fresh-view") === id} />
      </Suspense>
    );
  }

  return (
    <ProfileView
      id={id}
      player={player}
      session={session}
      freshView={headerList.get("x-fresh-view") === id}
    />
  );
}

async function IndexThenProfile({
  id,
  userId,
  session,
  freshView,
}: {
  id: string;
  userId: string;
  session: Session;
  freshView: boolean;
}) {
  await submitPlayer(id, userId);
  await indexPlayer(id);
  const player = await getPlayerCore(id);
  if (!player) notFound();
  return <ProfileView id={id} player={player} session={session} freshView={freshView} />;
}

async function ProfileView({
  id,
  player,
  session,
  freshView,
}: {
  id: string;
  player: PlayerCore;
  session: Session;
  freshView: boolean;
}) {
  if (freshView) {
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
        <div className="mx-auto w-2xl">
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



          <Tabs defaultValue="history" className="mt-10">
            <TabsList>
              <TabsTrigger value="history">Account history</TabsTrigger>
              <TabsTrigger value="details">Account details</TabsTrigger>
            </TabsList>
            <TabsContent value="history">
              <HistoryCards steamId={id} />
            </TabsContent>
            <TabsContent value="details">
              <div className="mt-2 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <ModelPreviewCard steamId={id} />
                </div>
                <AccountAgeCard
                  accountCreatedAt={p.accountCreatedAt}
                  estimated={p.accountAgeEstimated}
                />
                <SteamLevelCard steamLevel={p.steamLevel} />
                <BansCard gameBans={p.gameBans} vacBans={p.vacBans} />
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>
    </ViewTransition>
  );
}
