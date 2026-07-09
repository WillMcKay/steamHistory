import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { IconPriorityHighestFill24 } from "nucleo-core-fill-24";

export function SteamLevelCard({ steamLevel }: { steamLevel: number | null }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconPriorityHighestFill24 size={18} /> Steam level
        </CardTitle>
      </CardHeader>
      <CardContent>
        {steamLevel != null ? (
          <p className="text-2xl font-semibold tabular-nums">{steamLevel}</p>
        ) : (
          <>
            <p className="text-2xl font-semibold text-zinc-500">Unknown</p>
            <p className="mt-1 text-sm text-zinc-500">
              This profile is private, so its level is hidden.
            </p>
          </>
        )}
      </CardContent>
    </Card>
  );
}
