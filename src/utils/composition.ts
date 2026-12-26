import type { Agent } from "../types/valorant";

export const TEAM_SIZE = 5;
export const ROLES = ["Duelista", "Iniciador", "Controlador", "Sentinela"] as const;

export type Composition = string[];

export function addAgent(team: Composition, agentId: string): Composition {
  if (team.includes(agentId) || team.length >= TEAM_SIZE) return team;
  return [...team, agentId];
}

export function removeAgent(team: Composition, agentId: string): Composition {
  return team.filter((id) => id !== agentId);
}

export function toggleAgent(team: Composition, agentId: string): Composition {
  return team.includes(agentId) ? removeAgent(team, agentId) : addAgent(team, agentId);
}

export function countRoles(team: Composition, agents: Agent[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const role of ROLES) counts[role] = 0;
  for (const id of team) {
    const agent = agents.find((a) => a.id === id);
    if (agent) counts[agent.role] = (counts[agent.role] ?? 0) + 1;
  }
  return counts;
}

export interface CompositionAnalysis {
  complete: boolean;
  missingRoles: string[];
  duplicatedRoles: string[];
  score: number;
  verdict: string;
  tips: string[];
}

/** Avalia o equilíbrio de funções da composição (0 a 100). */
export function analyzeComposition(team: Composition, agents: Agent[]): CompositionAnalysis {
  const counts = countRoles(team, agents);
  const missingRoles = ROLES.filter((r) => (counts[r] ?? 0) === 0);
  const duplicatedRoles = ROLES.filter((r) => (counts[r] ?? 0) > 1);
  const complete = team.length === TEAM_SIZE;
  const tips: string[] = [];

  let score = 100 - missingRoles.length * 18;
  for (const role of duplicatedRoles) {
    const extra = (counts[role] ?? 0) - 1;
    score -= extra * (role === "Duelista" ? 6 : 10);
  }
  if (!complete) score -= (TEAM_SIZE - team.length) * 4;
  score = Math.max(0, Math.min(100, score));

  if (team.length === 0) {
    return {
      complete: false,
      missingRoles: [...missingRoles],
      duplicatedRoles: [],
      score: 0,
      verdict: "Composição incompleta",
      tips: ["Escolha até 5 agentes para montar sua composição."],
    };
  }
  if (missingRoles.length > 0) {
    tips.push(`Sem ${missingRoles.join(", ")}: a equipe pode perder utilidade importante.`);
  }
  if ((counts["Duelista"] ?? 0) >= 3) {
    tips.push("Muitos duelistas: cuidado com a falta de controle de área e informação.");
  }
  if ((counts["Controlador"] ?? 0) === 0 && team.length > 0) {
    tips.push("Considere um Controlador para bloquear visão com fumaças.");
  }
  if ((counts["Sentinela"] ?? 0) === 0 && team.length > 0) {
    tips.push("Sem Sentinela, os flancos e o pós-plantio ficam mais vulneráveis.");
  }
  if (complete && missingRoles.length === 0) {
    tips.push("Composição equilibrada: todas as funções estão representadas.");
  }

  let verdict = "Composição incompleta";
  if (complete) {
    verdict = score >= 85 ? "Equipe equilibrada" : score >= 60 ? "Equipe razoável" : "Equipe desbalanceada";
  }

  return { complete, missingRoles: [...missingRoles], duplicatedRoles: [...duplicatedRoles], score, verdict, tips };
}

export function isComposition(value: unknown): value is Composition {
  return Array.isArray(value) && value.every((v) => typeof v === "string") && value.length <= TEAM_SIZE;
}

/** Codifica a composição para compartilhar via URL. */
export function encodeTeam(team: Composition): string {
  return team.join(",");
}

export function decodeTeam(raw: string | null): Composition {
  if (!raw) return [];
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)
    .slice(0, TEAM_SIZE);
}
