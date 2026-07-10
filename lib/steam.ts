const KEY = process.env.STEAM_KEY;
const BASE = "https://api.steampowered.com";

export type SteamSummary = {
  steamId: string;
  personaName: string;
  avatarHash: string;
  avatarUrl: string;
  profileUrl: string;
  visibility: number;
  timeCreated: number | null;
};

type RawPlayer = {
  steamid: string;
  personaname: string;
  avatarhash: string;
  avatarfull: string;
  profileurl: string;
  communityvisibilitystate: number;
  timecreated?: number;
};

function requireKey(): string {
  if (!KEY) throw new Error("STEAM_KEY is not set");
  return KEY;
}

const STEAMID64 = /^\d{17}$/;


export function parseSteamInput(
  input: string,
): { steamId: string } | { vanity: string } {
  const trimmed = input.trim();

  if (STEAMID64.test(trimmed)) return { steamId: trimmed };

  const profiles = trimmed.match(/steamcommunity\.com\/profiles\/(\d{17})/i);
  if (profiles) return { steamId: profiles[1] };

  const vanityUrl = trimmed.match(/steamcommunity\.com\/id\/([^/?#]+)/i);
  if (vanityUrl) return { vanity: vanityUrl[1] };

  // Bare token: a 17-digit string was already handled; treat the rest as vanity.
  return { vanity: trimmed.replace(/\/+$/, "") };
}

export async function resolveVanity(vanity: string): Promise<string | null> {
  const url = `${BASE}/ISteamUser/ResolveVanityURL/v1/?key=${requireKey()}&vanityurl=${encodeURIComponent(
    vanity,
  )}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`ResolveVanityURL failed: ${res.status}`);
  const { response } = (await res.json()) as {
    response: { success: number; steamid?: string };
  };
  return response.success === 1 && response.steamid ? response.steamid : null;
}

export async function resolveToSteamId(input: string): Promise<string | null> {
  const parsed = parseSteamInput(input);
  if ("steamId" in parsed) return parsed.steamId;
  return resolveVanity(parsed.vanity);
}

function mapPlayer(p: RawPlayer): SteamSummary {
  return {
    steamId: p.steamid,
    personaName: p.personaname,
    avatarHash: p.avatarhash,
    avatarUrl: p.avatarfull,
    profileUrl: p.profileurl,
    visibility: p.communityvisibilitystate,
    timeCreated: p.timecreated ?? null,
  };
}

export async function fetchSummaries(
  steamIds: string[],
): Promise<Map<string, SteamSummary>> {
  if (steamIds.length === 0) return new Map();
  if (steamIds.length > 100) {
    throw new Error("GetPlayerSummaries accepts at most 100 ids per request");
  }
  const url = `${BASE}/ISteamUser/GetPlayerSummaries/v2/?key=${requireKey()}&steamids=${steamIds.join(
    ",",
  )}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GetPlayerSummaries failed: ${res.status}`);
  const { response } = (await res.json()) as { response: { players: RawPlayer[] } };
  const map = new Map<string, SteamSummary>();
  for (const raw of response.players ?? []) {
    map.set(raw.steamid, mapPlayer(raw));
  }
  return map;
}

export async function fetchSteamLevel(steamId: string): Promise<number | null> {
  const url = `${BASE}/IPlayerService/GetSteamLevel/v1/?key=${requireKey()}&steamid=${steamId}`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const { response } = (await res.json()) as {
      response: { player_level?: number };
    };
    return response.player_level ?? null;
  } catch {
    return null;
  }
}

export type SteamBans = {
  gameBans: number;
  vacBans: number;
};

type RawBans = {
  SteamId: string;
  NumberOfGameBans: number;
  NumberOfVACBans: number;
};

/**
 * Fetch ban counts for up to 100 SteamID64s in one request. Ban data is
 * public even for private profiles. Returns a map keyed by steamId.
 */
export async function fetchBans(
  steamIds: string[],
): Promise<Map<string, SteamBans>> {
  if (steamIds.length === 0) return new Map();
  if (steamIds.length > 100) {
    throw new Error("GetPlayerBans accepts at most 100 ids per request");
  }
  const url = `${BASE}/ISteamUser/GetPlayerBans/v1/?key=${requireKey()}&steamids=${steamIds.join(
    ",",
  )}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`GetPlayerBans failed: ${res.status}`);
  const { players } = (await res.json()) as { players: RawBans[] };
  const map = new Map<string, SteamBans>();
  for (const raw of players ?? []) {
    map.set(raw.SteamId, {
      gameBans: raw.NumberOfGameBans,
      vacBans: raw.NumberOfVACBans,
    });
  }
  return map;
}

const NEIGHBOR_SPAN = 10;

export function neighborIds(steamId: string): string[] {
  const id = BigInt(steamId);
  const neighbors: string[] = [];
  for (let offset = 1; offset <= NEIGHBOR_SPAN; offset++) {
    neighbors.push((id - BigInt(offset)).toString());
    neighbors.push((id + BigInt(offset)).toString());
  }
  return neighbors;
}

/** Median creation date across summaries, or null if none expose one. */
export function medianCreationDate(
  summaries: Iterable<SteamSummary>,
): Date | null {
  const times = [...summaries]
    .map((s) => s.timeCreated)
    .filter((t): t is number => t != null)
    .sort((a, b) => a - b);
  if (times.length === 0) return null;
  return new Date(times[Math.floor(times.length / 2)] * 1000);
}
