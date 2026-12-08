import {
  steamAppearance,
  skinToneColor,
  hairDye,
  hairStyle,
  type RustAppearance,
} from "@/lib/rust-appearance";

// A stylised bust coloured from the SteamID-derived appearance. Deterministic
// per player; a real glTF export can replace this later (same appearance data).
export function RustCharacter({
  steamId,
  appearance,
  size = 96,
  className,
}: {
  steamId?: string | bigint;
  appearance?: RustAppearance;
  size?: number;
  className?: string;
}) {
  const a = appearance ?? steamAppearance(steamId!);
  const skin = skinToneColor(a.skinColor);
  const dye = hairDye(a.dyeNumber).color;
  const style = hairStyle(a.hairNumber);
  // slight skin shading for the neck
  const neck = shade(skin, -0.12);

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={`Rust character preview${a.female ? ", female" : ", male"}`}
    >
      <rect width="100" height="100" rx="14" className="fill-zinc-100 dark:fill-zinc-800" />
      {/* shoulders / shirt */}
      <path d="M18 100 C18 78 34 70 50 70 C66 70 82 78 82 100 Z" className="fill-zinc-400 dark:fill-zinc-600" />
      {/* neck */}
      <rect x="43" y="56" width="14" height="16" rx="6" fill={neck} />
      {/* head */}
      <ellipse cx="50" cy="42" rx="18" ry="21" fill={skin} />
      {/* ears */}
      <circle cx="32" cy="43" r="3.4" fill={skin} />
      <circle cx="68" cy="43" r="3.4" fill={skin} />
      {/* hair */}
      <Hair style={style} female={a.female} color={dye} />
      {/* eyes */}
      <circle cx="43" cy="42" r="1.9" className="fill-zinc-900" />
      <circle cx="57" cy="42" r="1.9" className="fill-zinc-900" />
    </svg>
  );
}

function Hair({
  style,
  female,
  color,
}: {
  style: string;
  female: boolean;
  color: string;
}) {
  if (style === "Shaved") {
    // faint stubble cap only
    return <path d="M32 36 C32 24 68 24 68 36 C60 30 40 30 32 36 Z" fill={color} opacity={0.55} />;
  }
  const top = <path d="M30 40 C30 20 70 20 70 40 C64 30 36 30 30 40 Z" fill={color} />;
  if (style === "Short") return top;
  if (style === "Medium")
    return (
      <>
        {top}
        <path d="M30 40 C28 48 30 54 32 56 L34 44 C33 42 31 41 30 40 Z" fill={color} />
        <path d="M70 40 C72 48 70 54 68 56 L66 44 C67 42 69 41 70 40 Z" fill={color} />
      </>
    );
  // Long
  return (
    <>
      {top}
      <path d="M30 40 C24 52 26 66 30 74 L37 72 C33 60 33 48 34 44 C32 42 31 41 30 40 Z" fill={color} />
      <path d="M70 40 C76 52 74 66 70 74 L63 72 C67 60 67 48 66 44 C68 42 69 41 70 40 Z" fill={color} />
      {female && <path d="M34 26 C44 20 56 20 66 26 C58 22 42 22 34 26 Z" fill={color} />}
    </>
  );
}

// Lighten (amount > 0) or darken (amount < 0) a #rrggbb color.
function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp((n >> 16) + 255 * amount);
  const g = clamp(((n >> 8) & 0xff) + 255 * amount);
  const b = clamp((n & 0xff) + 255 * amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
