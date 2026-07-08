"use client";

import { useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { signInWithSteam } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";

import { toggleVote } from "./vote-actions";
import { IconChevronUp2Outline24 } from "nucleo-core-outline-24";

function UpvoteFace({
  voted,
  disabled,
}: {
  voted: boolean;
  disabled: boolean;
}) {
  const { pending } = useFormStatus();
  const [pop, setPop] = useState(false);
  const prevVoted = useRef(voted);

  useEffect(() => {
    if (voted && !prevVoted.current) setPop(true);
    prevVoted.current = voted;
  }, [voted]);

  return (
    <Button
      type={disabled ? "button" : "submit"}
      variant={voted ? "default" : "outline"}
      disabled={pending}
      aria-disabled={disabled || undefined}
      aria-pressed={disabled ? undefined : voted}
      className={
        disabled
          ? "cursor-not-allowed opacity-50"
          : "transition-transform active:scale-[0.96]"
      }
    >
      <IconChevronUp2Outline24
        size={8}
        className={pop ? "upvote-pop" : undefined}
        onAnimationEnd={() => setPop(false)}
      />
      <span>Upvote</span>
    </Button>
  );
}

export function UpvoteButton({
  steamId,
  voted,
  loggedIn,
}: {
  steamId: string;
  voted: boolean;
  loggedIn: boolean;
}) {
  if (loggedIn) {
    return (
      <form action={toggleVote}>
        <input type="hidden" name="steamId" value={steamId} />
        <UpvoteFace voted={voted} disabled={false} />
      </form>
    );
  }

  return (
    <HoverCard>
      <HoverCardTrigger asChild>
        <UpvoteFace voted={voted} disabled />
      </HoverCardTrigger>
      <HoverCardContent className="w-auto py-2 text-sm">
        <button onClick={() => signInWithSteam(`/${steamId}`)} className="underline">
          Log in
        </button>{" "}
        to upvote
      </HoverCardContent>
    </HoverCard>
  );
}
