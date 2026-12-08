import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { RustCharacter } from "@/components/rust-character";
import {
  steamAppearance,
  skinToneColor,
  hairDye,
  hairStyle,
  pick,
} from "@/lib/rust-appearance";
import { IconUserOutline24 } from "nucleo-core-outline-24";

// Character preview derived from the SteamID. When a real glTF export exists
// for a player, the <RustCharacter> below is the single spot to swap for a 3D
// viewer — it already receives everything an exporter needs via `appearance`.
export function ModelPreviewCard({ steamId }: { steamId: string }) {
  const a = steamAppearance(steamId);
  const dye = hairDye(a.dyeNumber);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <IconUserOutline24 size={18} /> In-game appearance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <RustCharacter steamId={steamId} size={96} className="shrink-0" />
          <dl className="grid flex-1 grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
            <Row label="Sex" value={a.female ? "Female" : "Male"} />
            <Row
              label="Skin tone"
              value={`${pick(a.skinColor, 10) + 1}/10`}
              swatch={skinToneColor(a.skinColor)}
            />
            <Row label="Hair" value={hairStyle(a.hairNumber)} />
            <Row label="Hair dye" value={dye.name} swatch={dye.color} />
            <Row label="Face" value={`#${pick(a.skinNumber, 100)}`} />
            <Row label="Head" value={`#${pick(a.meshNumber, 100)}`} />
          </dl>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Generated deterministically from the SteamID (matches the game&apos;s
          own rolls). Colours are approximate until a 3D model is exported.
        </p>
      </CardContent>
    </Card>
  );
}

function Row({
  label,
  value,
  swatch,
}: {
  label: string;
  value: string;
  swatch?: string;
}) {
  return (
    <div className="flex items-center justify-between gap-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="flex items-center gap-1.5 font-medium tabular-nums">
        {swatch && (
          <span
            className="inline-block size-3 rounded-full ring-1 ring-foreground/15"
            style={{ backgroundColor: swatch }}
          />
        )}
        {value}
      </dd>
    </div>
  );
}
