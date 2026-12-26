import type { Ability, Agent, DamageRange, GameMap, Weapon } from "../types/valorant";
import { stripMarkup } from "../utils/text";

export const VALORANT_API_BASE = "https://valorant-api.com/v1";

export class ValorantApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ValorantApiError";
    this.status = status;
  }
}

export const SLOT_LABELS: Record<string, string> = {
  Ability1: "Habilidade C",
  Ability2: "Habilidade Q",
  Grenade: "Habilidade E",
  Ultimate: "Suprema (X)",
  Passive: "Passiva",
};

const SLOT_ORDER = ["Ability1", "Ability2", "Grenade", "Ultimate", "Passive"];

interface RawAbility {
  slot?: string;
  displayName?: string | null;
  description?: string | null;
  displayIcon?: string | null;
}

interface RawAgent {
  uuid?: string;
  displayName?: string;
  description?: string | null;
  displayIcon?: string | null;
  fullPortrait?: string | null;
  bustPortrait?: string | null;
  background?: string | null;
  backgroundGradientColors?: string[] | null;
  isPlayableCharacter?: boolean;
  role?: { displayName?: string; displayIcon?: string | null; description?: string | null } | null;
  abilities?: RawAbility[] | null;
}

export function normalizeAbility(raw: RawAbility): Ability | null {
  if (!raw?.displayName) return null;
  const slot = raw.slot ?? "";
  return {
    slot,
    slotLabel: SLOT_LABELS[slot] ?? slot,
    name: raw.displayName,
    description: stripMarkup(raw.description),
    icon: raw.displayIcon ?? "",
  };
}

export function normalizeAgent(raw: RawAgent): Agent | null {
  if (!raw?.uuid || !raw.displayName || !raw.role?.displayName) return null;
  const abilities = (raw.abilities ?? [])
    .map(normalizeAbility)
    .filter((a): a is Ability => a !== null)
    .sort((a, b) => SLOT_ORDER.indexOf(a.slot) - SLOT_ORDER.indexOf(b.slot));
  return {
    id: raw.uuid,
    name: raw.displayName,
    description: stripMarkup(raw.description),
    role: raw.role.displayName,
    roleIcon: raw.role.displayIcon ?? "",
    roleDescription: stripMarkup(raw.role.description),
    icon: raw.displayIcon ?? "",
    portrait: raw.fullPortrait ?? raw.bustPortrait ?? raw.displayIcon ?? "",
    background: raw.background ?? "",
    colors: (raw.backgroundGradientColors ?? []).map((c) => `#${c.slice(0, 6)}`),
    abilities,
  };
}

export function normalizeAgents(json: unknown): Agent[] {
  const data = (json as { data?: RawAgent[] } | null)?.data;
  if (!Array.isArray(data)) return [];
  return data
    .filter((a) => a.isPlayableCharacter !== false)
    .map(normalizeAgent)
    .filter((a): a is Agent => a !== null)
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

const PENETRATION: Record<string, string> = {
  "EWallPenetrationDisplayType::Low": "Baixa",
  "EWallPenetrationDisplayType::Medium": "Média",
  "EWallPenetrationDisplayType::High": "Alta",
};

interface RawWeapon {
  uuid?: string;
  displayName?: string;
  category?: string;
  displayIcon?: string | null;
  weaponStats?: {
    fireRate?: number;
    magazineSize?: number;
    reloadTimeSeconds?: number;
    equipTimeSeconds?: number;
    wallPenetration?: string;
    damageRanges?: { rangeStartMeters?: number; rangeEndMeters?: number; headDamage?: number; bodyDamage?: number; legDamage?: number }[];
  } | null;
  shopData?: { cost?: number; categoryText?: string | null } | null;
}

export function normalizeWeapon(raw: RawWeapon): Weapon | null {
  if (!raw?.uuid || !raw.displayName) return null;
  const stats = raw.weaponStats;
  const damageRanges: DamageRange[] = (stats?.damageRanges ?? []).map((d) => ({
    start: d.rangeStartMeters ?? 0,
    end: d.rangeEndMeters ?? 0,
    head: d.headDamage ?? 0,
    body: d.bodyDamage ?? 0,
    leg: d.legDamage ?? 0,
  }));
  const categoryFromEnum = (raw.category ?? "").split("::")[1] ?? "";
  return {
    id: raw.uuid,
    name: raw.displayName,
    category: raw.shopData?.categoryText || categoryFromEnum || "Outros",
    icon: raw.displayIcon ?? "",
    cost: typeof raw.shopData?.cost === "number" ? raw.shopData.cost : null,
    fireRate: typeof stats?.fireRate === "number" ? stats.fireRate : null,
    magazineSize: typeof stats?.magazineSize === "number" ? stats.magazineSize : null,
    reloadTime: typeof stats?.reloadTimeSeconds === "number" ? stats.reloadTimeSeconds : null,
    equipTime: typeof stats?.equipTimeSeconds === "number" ? stats.equipTimeSeconds : null,
    penetration: stats?.wallPenetration ? (PENETRATION[stats.wallPenetration] ?? "—") : "—",
    damageRanges,
  };
}

export function normalizeWeapons(json: unknown): Weapon[] {
  const data = (json as { data?: RawWeapon[] } | null)?.data;
  if (!Array.isArray(data)) return [];
  return data
    .map(normalizeWeapon)
    .filter((w): w is Weapon => w !== null && w.damageRanges.length > 0)
    .sort((a, b) => (a.cost ?? 0) - (b.cost ?? 0) || a.name.localeCompare(b.name, "pt-BR"));
}

interface RawMap {
  uuid?: string;
  displayName?: string;
  coordinates?: string | null;
  tacticalDescription?: string | null;
  splash?: string | null;
  listViewIcon?: string | null;
}

export function normalizeMap(raw: RawMap): GameMap | null {
  if (!raw?.uuid || !raw.displayName || !raw.tacticalDescription) return null;
  return {
    id: raw.uuid,
    name: raw.displayName,
    coordinates: (raw.coordinates ?? "").trim(),
    sites: raw.tacticalDescription,
    splash: raw.splash ?? "",
    listIcon: raw.listViewIcon ?? raw.splash ?? "",
  };
}

export function normalizeMaps(json: unknown): GameMap[] {
  const data = (json as { data?: RawMap[] } | null)?.data;
  if (!Array.isArray(data)) return [];
  const seen = new Set<string>();
  return data
    .map(normalizeMap)
    .filter((m): m is GameMap => m !== null)
    .filter((m) => (seen.has(m.name) ? false : (seen.add(m.name), true)))
    .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
}

async function getJson(path: string, signal?: AbortSignal): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch(`${VALORANT_API_BASE}${path}`, { signal, headers: { Accept: "application/json" } });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new ValorantApiError("Sem conexão com a Valorant API. Verifique sua internet.", 0);
  }
  if (response.status === 429) {
    throw new ValorantApiError("Muitas requisições à Valorant API. Aguarde alguns segundos.", 429);
  }
  if (!response.ok) {
    throw new ValorantApiError(`A Valorant API respondeu com erro (HTTP ${response.status}).`, response.status);
  }
  return response.json();
}

export async function fetchAgents(signal?: AbortSignal): Promise<Agent[]> {
  return normalizeAgents(await getJson("/agents?language=pt-BR&isPlayableCharacter=true", signal));
}

export async function fetchWeapons(signal?: AbortSignal): Promise<Weapon[]> {
  return normalizeWeapons(await getJson("/weapons?language=pt-BR", signal));
}

export async function fetchMaps(signal?: AbortSignal): Promise<GameMap[]> {
  return normalizeMaps(await getJson("/maps?language=pt-BR", signal));
}
