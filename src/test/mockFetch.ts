import { vi } from "vitest";
import { rawAgents, rawMaps, rawWeapons } from "./fixtures";

export function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

/** Mock de fetch que roteia pela URL da Valorant API. */
export function mockValorantFetch(overrides: { agents?: () => Response | Promise<Response> } = {}) {
  const fn = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url.includes("/agents")) return overrides.agents ? overrides.agents() : jsonResponse(rawAgents);
    if (url.includes("/weapons")) return jsonResponse(rawWeapons);
    if (url.includes("/maps")) return jsonResponse(rawMaps);
    return jsonResponse({ error: "not found" }, 404);
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}
