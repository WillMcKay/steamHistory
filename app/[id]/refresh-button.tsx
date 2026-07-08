"use client";

import { useFormStatus } from "react-dom";
import { signInWithSteam } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

import { forceRefresh } from "./refresh-actions";
import { IconArrowRotateClockwiseOutline24 } from "nucleo-core-outline-24";

function RefreshFace({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();

  return (
    <Button
      type={disabled ? "button" : "submit"}
      variant="outline"
      disabled={pending}
      aria-disabled={disabled || undefined}
      className={
        disabled
          ? "cursor-not-allowed opacity-50"
          : "transition-transform active:scale-[0.96]"
      }
    >
      <IconArrowRotateClockwiseOutline24
        size={8}
        className={pending ? "animate-spin" : undefined}
      />
      <span>{pending ? "Refreshing…" : "Refresh"}</span>
    </Button>
  );
}

export function RefreshButton({
  steamId,
  loggedIn,
  onCooldown,
}: {
  steamId: string;
  loggedIn: boolean;
  onCooldown: boolean;
}) {
  if (loggedIn && onCooldown) {
    return (
      <HoverCard>
        <HoverCardTrigger asChild>
          <RefreshFace disabled />
        </HoverCardTrigger>
        <HoverCardContent className="w-auto py-2 text-sm">
          Refreshed recently — try again later
        </HoverCardContent>
      </HoverCard>
    );
  }

  if (loggedIn) {
    return (
      <form action={forceRefresh}>
        <input type="hidden" name="steamId" value={steamId} />
        <RefreshFace disabled={false} />
      </form>
    );
  }

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <RefreshFace disabled />
      </HoverCardTrigger>
      <HoverCardContent className="w-auto py-2 text-sm">
        <button onClick={() => signInWithSteam(`/${steamId}`)} className="underline">
          Log in
        </button>{" "}
        to refresh
      </HoverCardContent>
    </HoverCard>
  );
}
