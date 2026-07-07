"use client";

import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
import {
  IconCircularLoaderOutline24,
  IconMagnifierOutline24,
} from "nucleo-core-outline-24";

import { useActionState } from "react";
import { lookupPlayer, type LookupState } from "../app/actions";

const initial: LookupState = { error: null };

export function PlayerSearch() {
  const [state, action, pending] = useActionState(lookupPlayer, initial);

  return (
    <form action={action} className="flex w-full flex-col gap-2">
      <InputGroup className="h-10 w-full rounded-full px-2 ring-1 ring-zinc-300 focus-within:ring-2 focus-within:ring-zinc-400">
        <InputGroupInput
          className="peer text-base placeholder:text-foreground/40"
          name="input"
          placeholder="Search SteamID64, vanity name, or profile URL"
          autoComplete="off"
          required
          disabled={pending}
        />
        <InputGroupAddon className="peer-placeholder-shown:text-foreground/40">
          <IconMagnifierOutline24 />
        </InputGroupAddon>
        {pending && (
          <InputGroupAddon align="inline-end">
            <IconCircularLoaderOutline24 className="animate-spin" />
          </InputGroupAddon>
        )}
      </InputGroup>
    </form>
  );
}
