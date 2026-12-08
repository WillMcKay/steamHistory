import { ViewTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { IconChevronUp2Outline24 } from "nucleo-core-outline-24";
import { IconEye2Fill24 } from 'nucleo-core-essential-fill-24';

import { TagChip } from "@/components/tag-chip";
import { RustCharacter } from "@/components/rust-character";
import type { PlayerCardData } from "@/lib/players-shared";

export function PlayerCard({ player }: { player: PlayerCardData }) {
  return (
    <Link
      href={`/${player.steamId}`}
      className="flex items-center gap-3 rounded-lg border border-zinc-200 bg-white p-3 transition-[translate,box-shadow,border-color,background-color] duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800"
    >
      {player.avatarUrl && (
        <ViewTransition name={`avatar-${player.steamId}`} share="morph">
          <Image
            src={player.avatarUrl}
            alt={player.personaName ?? player.steamId}
            width={40}
            height={40}
            className="rounded outline -outline-offset-1 outline-black/10 dark:outline-white/10"
          />
        </ViewTransition>
      )}
      <RustCharacter
        steamId={player.steamId}
        size={40}
        className="shrink-0 rounded outline -outline-offset-1 outline-black/10 dark:outline-white/10"
      />
      <div className="min-w-0">
        <div className="truncate font-medium">
          {player.personaName ?? "Unknown"}
        </div>
        <div className="flex items-center gap-3 text-xs text-zinc-500">
          <div className="flex items-center gap-1">
            <IconEye2Fill24 size={12} />
            <span className="tabular-nums">{player.viewCount}</span> views
          </div>
          <div className="flex items-center gap-1">
            <IconChevronUp2Outline24 size={12} />
            <span className="tabular-nums">{player.voteCount}</span> upvotes
          </div>
        </div>
      </div>
      {player.tags.length > 0 && (
        <div className="ml-auto flex flex-wrap justify-end gap-1">
          {player.tags.map((t) => (
            <TagChip key={t.id} name={t.name} color={t.color} />
          ))}
        </div>
      )}
    </Link>
  );
}
