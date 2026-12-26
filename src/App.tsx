import { useCallback, useState } from "react";
import { AgentsView } from "./components/AgentsView";
import { WeaponsView } from "./components/WeaponsView";
import { MapsView } from "./components/MapsView";
import { CompositionView } from "./components/CompositionView";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { TEAM_SIZE, isComposition, toggleAgent, type Composition } from "./utils/composition";
import type { TabId } from "./types/valorant";

export const TEAM_STORAGE_KEY = "valorant-hub:composicao";

const TABS: { id: TabId; label: string; icon: string }[] = [
  { id: "agentes", label: "Agentes", icon: "🧍" },
  { id: "armas", label: "Armas", icon: "🔫" },
  { id: "mapas", label: "Mapas", icon: "🗺️" },
  { id: "composicao", label: "Composição", icon: "🧩" },
];

export function App() {
  const [tab, setTab] = useState<TabId>("agentes");
  const [team, setTeam] = useLocalStorage<Composition>(TEAM_STORAGE_KEY, [], isComposition);

  const onToggleTeam = useCallback((id: string) => setTeam((t) => toggleAgent(t, id)), [setTeam]);
  const onClear = useCallback(() => setTeam([]), [setTeam]);

  return (
    <div className="app">
      <header className="hero">
        <div className="hero-inner">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">V</span>
            <div>
              <h1>Valorant Hub</h1>
              <p>Guia tático em português: agentes, habilidades, armas, mapas e composição de equipe.</p>
            </div>
          </div>
          <button type="button" className="team-badge" onClick={() => setTab("composicao")} aria-label={`Abrir composição com ${team.length} de ${TEAM_SIZE} agentes`}>
            <span>Equipe</span>
            <strong>{team.length}/{TEAM_SIZE}</strong>
          </button>
        </div>
        <nav className="tabs" role="tablist" aria-label="Seções do guia">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              id={`tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`panel-${t.id}`}
              className={`tab ${tab === t.id ? "active" : ""}`}
              onClick={() => setTab(t.id)}
            >
              <span aria-hidden="true">{t.icon}</span> {t.label}
            </button>
          ))}
        </nav>
      </header>

      <main className="content" role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === "agentes" && <AgentsView team={team} onToggleTeam={onToggleTeam} />}
        {tab === "armas" && <WeaponsView />}
        {tab === "mapas" && <MapsView />}
        {tab === "composicao" && <CompositionView team={team} onToggleTeam={onToggleTeam} onClear={onClear} />}
      </main>

      <footer className="footer">
        <p>
          Dados fornecidos pela <a href="https://valorant-api.com" target="_blank" rel="noreferrer">Valorant API</a> (não oficial).
          Valorant é marca registrada da Riot Games. Projeto de portfólio sem vínculo com a Riot Games.
        </p>
      </footer>
    </div>
  );
}
