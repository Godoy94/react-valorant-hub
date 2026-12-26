export type RoleName = "Duelista" | "Iniciador" | "Controlador" | "Sentinela";

export interface Ability {
  slot: string;
  slotLabel: string;
  name: string;
  description: string;
  icon: string;
}

export interface Agent {
  id: string;
  name: string;
  description: string;
  role: string;
  roleIcon: string;
  roleDescription: string;
  icon: string;
  portrait: string;
  background: string;
  colors: string[];
  abilities: Ability[];
}

export interface DamageRange {
  start: number;
  end: number;
  head: number;
  body: number;
  leg: number;
}

export interface Weapon {
  id: string;
  name: string;
  category: string;
  icon: string;
  cost: number | null;
  fireRate: number | null;
  magazineSize: number | null;
  reloadTime: number | null;
  equipTime: number | null;
  penetration: string;
  damageRanges: DamageRange[];
}

export interface GameMap {
  id: string;
  name: string;
  coordinates: string;
  sites: string;
  splash: string;
  listIcon: string;
}

export type TabId = "agentes" | "armas" | "mapas" | "composicao";
