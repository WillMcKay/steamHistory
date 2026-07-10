import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { IconGavelFill24 } from "nucleo-core-fill-24";

function BanCount({ label, count }: { label: string; count: number | null }) {
  return (
    <div>
      <p
        className={
          count != null && count > 0
            ? "text-2xl font-semibold tabular-nums text-red-600 dark:text-red-500"
            : "text-2xl font-semibold tabular-nums"
        }
      >
        {count ?? "?"}
      </p>
      <p className="mt-1 text-sm text-zinc-500">{label}</p>
    </div>
  );
}

export function BansCard({
  gameBans,
  vacBans,
}: {
  gameBans: number | null;
  vacBans: number | null;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconGavelFill24 size={18} /> Bans
        </CardTitle>
      </CardHeader>
      <CardContent>
        {gameBans == null && vacBans == null ? (
          <>
            <p className="text-2xl font-semibold text-zinc-500">Unknown</p>
            <p className="mt-1 text-sm text-zinc-500">
              Ban data hasn&apos;t been fetched for this profile yet.
            </p>
          </>
        ) : (
          <div className="flex gap-8">
            <BanCount label="Game bans" count={gameBans} />
            <BanCount label="VAC bans" count={vacBans} />
          </div>
        )}
      </CardContent>
    </Card>
  );
}
