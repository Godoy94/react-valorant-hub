import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { App, TEAM_STORAGE_KEY } from "./App";
import { jsonResponse, mockValorantFetch } from "./test/mockFetch";
import { rawAgents } from "./test/fixtures";

beforeEach(() => {
  mockValorantFetch();
});

async function renderAgents() {
  render(<App />);
  await screen.findByRole("heading", { name: "Jett" });
}

describe("App — agentes", () => {
  it("mostra o título e carrega os agentes", async () => {
    await renderAgents();
    expect(screen.getByRole("heading", { level: 1, name: "Valorant Hub" })).toBeInTheDocument();
    expect(screen.getAllByTestId("agent-card")).toHaveLength(6);
  });

  it("mostra o estado de carregamento", () => {
    vi.stubGlobal("fetch", vi.fn(() => new Promise(() => {})));
    render(<App />);
    expect(screen.getByRole("status", { name: "Carregando agentes…" })).toBeInTheDocument();
  });

  it("filtra agentes por função", async () => {
    const user = userEvent.setup();
    await renderAgents();
    await user.click(screen.getByRole("button", { name: "Duelista" }));
    expect(screen.getAllByTestId("agent-card")).toHaveLength(3);
    expect(screen.queryByRole("heading", { name: "Sage" })).not.toBeInTheDocument();
  });

  it("busca agentes pelo nome", async () => {
    const user = userEvent.setup();
    await renderAgents();
    await user.type(screen.getByPlaceholderText("Buscar agente…"), "sov");
    expect(screen.getAllByTestId("agent-card")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Sova" })).toBeInTheDocument();
  });

  it("mostra estado vazio e permite limpar filtros", async () => {
    const user = userEvent.setup();
    await renderAgents();
    await user.type(screen.getByPlaceholderText("Buscar agente…"), "inexistente");
    expect(screen.getByText("Nenhum agente encontrado")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Limpar filtros" }));
    expect(screen.getAllByTestId("agent-card")).toHaveLength(6);
  });

  it("abre detalhes do agente com habilidades e fecha com Escape", async () => {
    const user = userEvent.setup();
    await renderAgents();
    await user.click(screen.getByRole("button", { name: "Ver detalhes de Jett" }));
    const dialog = screen.getByRole("dialog");
    expect(within(dialog).getByText("Tormenta de Aço")).toBeInTheDocument();
    expect(within(dialog).getByText("EQUIPE um conjunto de facas.")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("adiciona agente à equipe pelo modal e salva no localStorage", async () => {
    const user = userEvent.setup();
    await renderAgents();
    await user.click(screen.getByRole("button", { name: "Ver detalhes de Sage" }));
    await user.click(screen.getByRole("button", { name: "Adicionar à equipe" }));
    expect(screen.getByRole("button", { name: "Remover da equipe" })).toBeInTheDocument();
    await waitFor(() => expect(JSON.parse(localStorage.getItem(TEAM_STORAGE_KEY) ?? "[]")).toEqual(["sage"]));
    expect(screen.getByRole("button", { name: "Abrir composição com 1 de 5 agentes" })).toBeInTheDocument();
  });
});

describe("App — erros e nova tentativa", () => {
  it("mostra erro e recarrega ao tentar novamente", async () => {
    const user = userEvent.setup();
    let fail = true;
    mockValorantFetch({ agents: () => (fail ? jsonResponse({}, 503) : jsonResponse(rawAgents)) });
    render(<App />);
    expect(await screen.findByRole("alert")).toHaveTextContent("HTTP 503");
    fail = false;
    await user.click(screen.getByRole("button", { name: /Tentar novamente/ }));
    expect(await screen.findByRole("heading", { name: "Jett" })).toBeInTheDocument();
  });

  it("mostra vazio quando a API não retorna agentes", async () => {
    mockValorantFetch({ agents: () => jsonResponse({ data: [] }) });
    render(<App />);
    expect(await screen.findByText("Nenhum agente disponível")).toBeInTheDocument();
  });
});

describe("App — armas e mapas", () => {
  it("lista armas sem corpo a corpo e filtra por categoria", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Armas/ }));
    await screen.findByRole("heading", { name: "Vandal" });
    expect(screen.getAllByTestId("weapon-card")).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Armas Leves" }));
    expect(screen.getAllByTestId("weapon-card")).toHaveLength(1);
    expect(screen.getByText("Grátis")).toBeInTheDocument();
  });

  it("ordena armas por dano na cabeça", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Armas/ }));
    await screen.findByRole("heading", { name: "Vandal" });
    await user.selectOptions(screen.getByRole("combobox"), "damage");
    const names = screen.getAllByTestId("weapon-card").map((c) => within(c).getByRole("heading").textContent);
    expect(names).toEqual(["Operator", "Vandal", "Classic"]);
  });

  it("compara até três armas", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Armas/ }));
    await screen.findByRole("heading", { name: "Vandal" });
    const buttons = screen.getAllByRole("button", { name: "Comparar" });
    await user.click(buttons[0]);
    await user.click(buttons[1]);
    const compare = screen.getByLabelText("Comparação de armas");
    expect(within(compare).getByText("Comparação (2/3)")).toBeInTheDocument();
    await user.click(within(compare).getByRole("button", { name: "Limpar comparação" }));
    expect(screen.queryByLabelText("Comparação de armas")).not.toBeInTheDocument();
  });

  it("lista mapas competitivos e filtra por pontos", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Mapas/ }));
    await screen.findByRole("heading", { name: "Ascent" });
    expect(screen.getAllByTestId("map-card")).toHaveLength(3);
    expect(screen.queryByText("The Range")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Pontos A/B/C" }));
    expect(screen.getAllByTestId("map-card")).toHaveLength(2);
  });
});

describe("App — composição", () => {
  it("restaura a equipe salva no localStorage", async () => {
    const user = userEvent.setup();
    localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(["jett", "sage"]));
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Composição/ }));
    expect(await screen.findAllByTestId("team-slot")).toHaveLength(2);
    expect(screen.getAllByTestId("team-slot-empty")).toHaveLength(3);
  });

  it("ignora dados inválidos no localStorage", async () => {
    const user = userEvent.setup();
    localStorage.setItem(TEAM_STORAGE_KEY, "{quebrado");
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Composição/ }));
    expect(await screen.findAllByTestId("team-slot-empty")).toHaveLength(5);
  });

  it("monta equipe, analisa equilíbrio e limpa", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Composição/ }));
    const picker = await screen.findByRole("group", { name: "Escolher agentes para a equipe" });
    for (const name of ["Jett", "Sova", "Omen", "Sage"]) {
      await user.click(within(picker).getByRole("button", { name: new RegExp(name) }));
    }
    expect(screen.getAllByTestId("team-slot")).toHaveLength(4);
    await user.click(screen.getByRole("button", { name: "Remover Sage da equipe" }));
    expect(screen.getAllByTestId("team-slot")).toHaveLength(3);
    await user.click(screen.getByRole("button", { name: "Limpar equipe" }));
    expect(screen.getAllByTestId("team-slot-empty")).toHaveLength(5);
    await waitFor(() => expect(JSON.parse(localStorage.getItem(TEAM_STORAGE_KEY) ?? "[]")).toEqual([]));
  });

  it("impede mais de 5 agentes", async () => {
    const user = userEvent.setup();
    localStorage.setItem(TEAM_STORAGE_KEY, JSON.stringify(["jett", "reyna", "phoenix", "sova", "omen"]));
    render(<App />);
    await user.click(screen.getByRole("tab", { name: /Composição/ }));
    const picker = await screen.findByRole("group", { name: "Escolher agentes para a equipe" });
    expect(within(picker).getByRole("button", { name: /Sage/ })).toBeDisabled();
    expect(screen.getByTestId("comp-score")).toBeInTheDocument();
  });
});
