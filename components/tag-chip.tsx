import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { tagBadgeClasses } from "@/lib/tags";

export function TagChip({
  name,
  color,
  href,
  className,
}: {
  name: string;
  color: string;
  href?: string;
  className?: string;
}) {
  const badge = (
    <Badge
      variant="outline"
      className={cn(tagBadgeClasses(color), "font-medium", className)}
    >
      {name}
    </Badge>
  );
  return href ? <Link href={href}>{badge}</Link> : badge;
}
