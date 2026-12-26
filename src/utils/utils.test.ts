import { describe, expect, it } from "vitest";
import { formatCredits, formatNumber, normalizeSearch, stripMarkup } from "./text";
import {
  addAgent,
  analyzeComposition,
  countRoles,
  decodeTeam,
  encodeTeam,
  isComposition,
  removeAgent,
  toggleAgent,
} from "./composition";
import type { Agent } from "../types/valorant";

const agent = (id: string, role: string): Agent => ({
  id,
  name: id,
  description: "",
  role,
  roleIcon: "",
  roleDescription: "",
  icon: "",
  portrait: "",
  background: "",
  colors: [],
  abilities: [],
});

const agents = [
  agent("jett", "Duelista"),
  agent("reyna", "Duelista"),
  agent("phoenix", "Duelista"),
  agent("sova", "Iniciador"),
  agent("omen", "Controlador"),
  agent("sage", "Sentinela"),
];

describe("stripMarkup", () => {
  it("remove marcações da API e normaliza quebras de linha", () => {
    expect(stripMarkup("EQUIPE um <whitebold>Wingman</>.\r\nDepois")).toBe("EQUIPE um Wingman.\nDepois");
  });
  it("retorna vazio para valores nulos", () => {
    expect(stripMarkup(null)).toBe("");
    expect(stripMarkup(undefined)).toBe("");
  });
});

describe("normalizeSearch", () => {
  it("ignora acentos, caixa e espaços", () => {
    expect(normalizeSearch("  Precisão ")).toBe("precisao");
  });
});

describe("formatadores", () => {
  it("formata créditos em pt-BR", () => {
    expect(formatCredits(2900)).toBe("2.900 créditos");
    expect(formatCredits(0)).toBe("Grátis");
    expect(formatCredits(null)).toBe("—");
  });
  it("formata números com sufixo", () => {
    expect(formatNumber(9.75, "/s")).toBe("9,8/s");
    expect(formatNumber(null)).toBe("—");
  });
});

describe("composição", () => {
  it("adiciona agentes sem duplicar e respeita o limite de 5", () => {
    let team = addAgent([], "a");
    team = addAgent(team, "a");
    expect(team).toEqual(["a"]);
    team = ["a", "b", "c", "d", "e"];
    expect(addAgent(team, "f")).toEqual(team);
  });

  it("remove e alterna agentes", () => {
    expect(removeAgent(["a", "b"], "a")).toEqual(["b"]);
    expect(toggleAgent(["a"], "b")).toEqual(["a", "b"]);
    expect(toggleAgent(["a", "b"], "a")).toEqual(["b"]);
  });

  it("conta funções", () => {
    expect(countRoles(["jett", "reyna", "sage"], agents)).toEqual({ Duelista: 2, Iniciador: 0, Controlador: 0, Sentinela: 1 });
  });

  it("dá nota máxima para composição completa com todas as funções", () => {
    const result = analyzeComposition(["jett", "reyna", "sova", "omen", "sage"], agents);
    expect(result.complete).toBe(true);
    expect(result.score).toBe(94);
    expect(result.missingRoles).toEqual([]);
    expect(result.duplicatedRoles).toEqual(["Duelista"]);
  });

  it("penaliza funções ausentes e sugere melhorias", () => {
    const result = analyzeComposition(["jett", "reyna", "phoenix"], agents);
    expect(result.missingRoles).toEqual(["Iniciador", "Controlador", "Sentinela"]);
    expect(result.score).toBeLessThan(50);
    expect(result.verdict).toBe("Composição incompleta");
    expect(result.tips.some((t) => t.includes("Muitos duelistas"))).toBe(true);
  });

  it("orienta quando a equipe está vazia", () => {
    const result = analyzeComposition([], agents);
    expect(result.tips[0]).toContain("Escolha até 5 agentes");
  });

  it("valida composição vinda do localStorage", () => {
    expect(isComposition(["a", "b"])).toBe(true);
    expect(isComposition(["a", 1])).toBe(false);
    expect(isComposition(["a", "b", "c", "d", "e", "f"])).toBe(false);
    expect(isComposition("a")).toBe(false);
  });

  it("codifica e decodifica equipe", () => {
    expect(encodeTeam(["a", "b"])).toBe("a,b");
    expect(decodeTeam("a, b,,c,d,e,f,g")).toEqual(["a", "b", "c", "d", "e"]);
    expect(decodeTeam(null)).toEqual([]);
  });
});
