export const TAG_COLORS = [
  "zinc",
  "red",
  "amber",
  "green",
  "blue",
  "violet",
  "pink",
] as const;

export type TagColor = (typeof TAG_COLORS)[number];

const BADGE_CLASSES: Record<string, string> = {
  zinc: "border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
  red: "border-red-300 bg-red-100 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300",
  amber: "border-amber-300 bg-amber-100 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  green: "border-green-300 bg-green-100 text-green-700 dark:border-green-900 dark:bg-green-950 dark:text-green-300",
  blue: "border-blue-300 bg-blue-100 text-blue-700 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-300",
  violet: "border-violet-300 bg-violet-100 text-violet-700 dark:border-violet-900 dark:bg-violet-950 dark:text-violet-300",
  pink: "border-pink-300 bg-pink-100 text-pink-700 dark:border-pink-900 dark:bg-pink-950 dark:text-pink-300",
};

/** lowercase, non-alphanumerics to single "-", trimmed. */
export function slugify(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Tailwind classes for a tag chip; falls back to zinc for unknown keys. */
export function tagBadgeClasses(color: string): string {
  return BADGE_CLASSES[color] ?? BADGE_CLASSES.zinc;
}
