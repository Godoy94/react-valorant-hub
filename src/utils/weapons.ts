import type { Weapon } from "../types/valorant";

export function headDamage(weapon: Weapon): number {
  return weapon.damageRanges[0]?.head ?? 0;
}
