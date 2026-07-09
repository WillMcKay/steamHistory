import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { IconCircleDottedUserFill24 } from 'nucleo-core-fill-24';

function formatAccountAge(from: Date, to = new Date()): string {
  let months =
    (to.getFullYear() - from.getFullYear()) * 12 +
    (to.getMonth() - from.getMonth());
  if (to.getDate() < from.getDate()) months -= 1;
  if (months < 1) return "Less than a month";

  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts: string[] = [];
  if (years > 0) parts.push(`${years} ${years === 1 ? "year" : "years"}`);
  if (rest > 0) parts.push(`${rest} ${rest === 1 ? "month" : "months"}`);
  return parts.join(", ");
}

export function AccountAgeCard({
  accountCreatedAt,
  estimated,
}: {
  accountCreatedAt: Date | null;
  estimated: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconCircleDottedUserFill24 size={18} /> Account age
          {accountCreatedAt && estimated && (
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Badge
                    variant="outline"
                    className="border-amber-500/40 text-amber-600 dark:text-amber-500"
                  >
                    Estimated
                  </Badge>
                </TooltipTrigger>
                <TooltipContent>
                  Estimated from neighboring SteamID64's created around the same time.
                </TooltipContent>
              </Tooltip>
            </TooltipProvider>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {accountCreatedAt ? (
          <>
            <p className="text-2xl font-semibold tabular-nums">
              {formatAccountAge(accountCreatedAt)}
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              {estimated ? "Created around " : "Created "}
              {accountCreatedAt.toLocaleDateString(undefined, {
                year: "numeric",
                month: "short",
                day: "numeric",
              })}
            </p>
          </>
        ) : (
          <>
            <p className="text-2xl font-semibold text-zinc-500">Unknown</p>
            <p className="mt-1 text-sm text-zinc-500">
              This profile is private and no nearby accounts revealed a
              creation date.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
