// Deterministic Rust player appearance derived from a SteamID64.
//
// Rust does not store a player's face/skin/hair — the client generates them
// from the SteamID64 as a seed (BasePlayer.GetFloatBasedOnUserID feeding
// UnityEngine.Random's xorshift128 generator). This is a transliteration of
// that logic, bit-exact with the native client, so the values here match what
// the game draws. The skin/hair *colors* below are approximations of the
// in-game gradients (the exact gradient assets live in the game bundles); the
// rolls themselves (sex, which face/hair/dye index) are exact.

const MASK32 = 0xffffffffn;

/** UnityEngine.Random (xorshift128), bit-exact with UnityPlayer.dll. */
class UnityRandom {
  private s0: number;
  private s1: number;
  private s2: number;
  private s3: number;

  constructor(seed: number) {
    // Matches Random.InitState: LCG-seed the 4-word state (constant 1812433253).
    const s0 = seed >>> 0;
    const s1 = (Math.imul(s0, 1812433253) + 1) >>> 0;
    const s2 = (Math.imul(s1, 1812433253) + 1) >>> 0;
    const s3 = (Math.imul(s2, 1812433253) + 1) >>> 0;
    this.s0 = s0;
    this.s1 = s1;
    this.s2 = s2;
    this.s3 = s3;
  }

  private next(): number {
    const { s0, s1, s2, s3 } = this;
    const t = (s0 ^ (s0 << 11)) >>> 0;
    const w = (s3 ^ t ^ (((s3 >>> 11) ^ t) >>> 8)) >>> 0;
    this.s0 = s1;
    this.s1 = s2;
    this.s2 = s3;
    this.s3 = w;
    return w;
  }

  /** Random.value: 23-bit float in [0, 1). float32 math to stay bit-exact. */
  value(): number {
    return Math.fround(Math.fround(this.next() & 0x7fffff) * Math.fround(1.1920930376163597e-7));
  }

  range(lo: number, hi: number): number {
    const r = this.value();
    return Math.fround(
      Math.fround(Math.fround(lo) * r) +
        Math.fround(Math.fround(hi) * Math.fround(Math.fround(1) - r)),
    );
  }
}

/**
 * Rust BasePlayer.GetFloatBasedOnUserID: InitState((int)(seed + userID)) then
 * Random.Range(0, 1), taking `draws` consecutive rolls and keeping the last.
 * Only the low 32 bits of (seed + steamId) matter, exactly as the (int) cast does.
 */
function floatFromUserId(steamId: bigint, seed: number, draws = 1): number {
  const seed32 = Number((steamId + BigInt(seed)) & MASK32);
  const rng = new UnityRandom(seed32);
  let value = 0;
  for (let i = 0; i < draws; i++) value = rng.range(0, 1);
  return value;
}

export interface RustAppearance {
  female: boolean;
  skinColor: number; // 0..1 position on the race skin gradient
  skinNumber: number; // face subset roll (3rd draw)
  meshNumber: number; // SkinSet (race + head) roll
  hairNumber: number; // hair selection roll
  dyeNumber: number; // hair dye roll
  meshSubNumber: number; // Unity 6 sub-variant roll
}

/** The PlayerModel numbers the client derives from a SteamID64. */
export function steamAppearance(steamId: string | bigint): RustAppearance {
  const id = typeof steamId === "bigint" ? steamId : BigInt(steamId);
  return {
    female: floatFromUserId(id, 4332) > 0.5,
    skinColor: floatFromUserId(id, 5977),
    skinNumber: floatFromUserId(id, 3975, 3),
    meshNumber: floatFromUserId(id, 2647),
    hairNumber: floatFromUserId(id, 6338),
    dyeNumber: floatFromUserId(id, 8471),
    meshSubNumber: floatFromUserId(id, 4687),
  };
}

/** Rust PlayerModelHair.GetRandomHairType. */
export function randomHairType(hairNumber: number, typeIndex: number): number {
  const base = Math.floor(Math.fround(Math.fround(hairNumber) * Math.fround(100000)));
  return new UnityRandom((base + typeIndex) >>> 0).range(0, 1);
}

// ---------------------------------------------------------------------------
// Display helpers. Colors approximate the in-game gradients so the preview is
// recognisable without shipping the Rust asset bundles.

/** `(int)(number * count)` the way the game indexes into an option array. */
export function pick(roll: number, count: number): number {
  return Math.min(count - 1, Math.max(0, Math.floor(roll * count)));
}

// pale -> dark, spanning Rust's human skin-tone range.
const SKIN_TONES = [
  "#f2cdae",
  "#e8ba94",
  "#dcab7e",
  "#cd9568",
  "#bb8053",
  "#a66a41",
  "#8d5331",
  "#6f3f26",
  "#53301d",
  "#3a2113",
];

const HAIR_DYES = [
  { name: "Black", color: "#1a1613" },
  { name: "Dark brown", color: "#3b2a1d" },
  { name: "Brown", color: "#5a3b24" },
  { name: "Auburn", color: "#7a3b22" },
  { name: "Ginger", color: "#a9552b" },
  { name: "Dark blonde", color: "#8a6a3d" },
  { name: "Blonde", color: "#c9a35b" },
  { name: "Platinum", color: "#d9cba3" },
  { name: "Grey", color: "#9a9a93" },
];

const HAIR_STYLES = ["Shaved", "Short", "Medium", "Long"] as const;
export type HairStyle = (typeof HAIR_STYLES)[number];

export function skinToneColor(skinColor: number): string {
  return SKIN_TONES[pick(skinColor, SKIN_TONES.length)];
}

export function hairDye(dyeNumber: number): { name: string; color: string } {
  return HAIR_DYES[pick(dyeNumber, HAIR_DYES.length)];
}

export function hairStyle(hairNumber: number): HairStyle {
  return HAIR_STYLES[pick(hairNumber, HAIR_STYLES.length)];
}
