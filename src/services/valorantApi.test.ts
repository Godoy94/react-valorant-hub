import { describe, expect, it, vi } from "vitest";
import {
  ValorantApiError,
  fetchAgents,
  fetchMaps,
  fetchWeapons,
  normalizeAbility,
  normalizeAgents,
  normalizeMaps,
  normalizeWeapons,
} from "./valorantApi";
import { rawAgents, rawMaps, rawWeapons } from "../test/fixtures";
import { jsonResponse } from "../test/mockFetch";

describe("normalização", () => {
  it("normaliza agentes, ignora não jogáveis e ordena por nome", () => {
    const agents = normalizeAgents(rawAgents);
    expect(agents).toHaveLength(6);
    expect(agents.map((a) => a.name)).toEqual(["Jett", "Omen", "Phoenix", "Reyna", "Sage", "Sova"]);
    expect(agents[0].colors).toEqual(["#7ac6d1", "#0f1923"]);
  });

  it("ordena habilidades por slot e limpa marcações", () => {
    const jett = normalizeAgents(rawAgents)[0];
    expect(jett.abilities.map((a) => a.slotLabel)).toEqual([
      "Habilidade C",
      "Habilidade Q",
      "Habilidade E",
      "Suprema (X)",
      "Passiva",
    ]);
    expect(jett.abilities[3].description).toBe("EQUIPE um conjunto de facas.");
  });

  it("descarta habilidades sem nome e respostas inválidas", () => {
    expect(normalizeAbility({ slot: "Ability1", displayName: null })).toBeNull();
    expect(normalizeAgents(null)).toEqual([]);
    expect(normalizeAgents({ data: "x" })).toEqual([]);
  });

  it("normaliza armas, remove corpo a corpo e ordena por preço", () => {
    const weapons = normalizeWeapons(rawWeapons);
    expect(weapons.map((w) => w.name)).toEqual(["Classic", "Vandal", "Operator"]);
    expect(weapons[1].penetration).toBe("Média");
    expect(weapons[1].category).toBe("Fuzis de Assalto");
    expect(weapons[1].damageRanges[0].head).toBe(160);
  });

  it("mantém apenas mapas competitivos", () => {
    const maps = normalizeMaps(rawMaps);
    expect(maps.map((m) => m.name)).toEqual(["Ascent", "Haven", "Lotus"]);
    expect(normalizeMaps({})).toEqual([]);
  });
});

describe("fetch", () => {
  it("busca agentes em pt-BR", async () => {
    const fetchMock = vi.fn<(url: string) => Promise<Response>>(async () => jsonResponse(rawAgents));
    vi.stubGlobal("fetch", fetchMock);
    const agents = await fetchAgents();
    expect(agents).toHaveLength(6);
    expect(String(fetchMock.mock.calls[0][0])).toBe("https://valorant-api.com/v1/agents?language=pt-BR&isPlayableCharacter=true");
  });

  it("busca armas e mapas", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => jsonResponse(String(url).includes("weapons") ? rawWeapons : rawMaps)));
    expect(await fetchWeapons()).toHaveLength(3);
    expect(await fetchMaps()).toHaveLength(3);
  });

  it("lança erro amigável em HTTP 500", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({}, 500)));
    await expect(fetchAgents()).rejects.toThrow("HTTP 500");
  });

  it("lança erro específico em HTTP 429", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => jsonResponse({}, 429)));
    await expect(fetchWeapons()).rejects.toBeInstanceOf(ValorantApiError);
  });

  it("trata falha de rede", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError("Failed to fetch"); }));
    await expect(fetchMaps()).rejects.toThrow("Sem conexão");
  });
});
