"use client";

import { useRouter } from "next/navigation";
import { IconChevronLeft2Outline24 } from "nucleo-core-outline-24";

/** History-aware back button; falls back to home when opened directly. */
export function BackButton() {
  const router = useRouter();

  return (
    <button
      type="button"
      onClick={() => {
        if (window.history.length > 1) router.back();
        else router.push("/");
      }}
      className="flex cursor-pointer items-center gap-1 text-sm text-zinc-500 transition-colors hover:text-zinc-700"
    >
      <IconChevronLeft2Outline24 size={12} />
      Back
    </button>
  );
}
