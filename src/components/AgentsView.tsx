import { useMemo, useState } from "react";
import { fetchAgents } from "../services/valorantApi";
import { useAsyncData } from "../hooks/useAsyncData";
import { normalizeSearch } from "../utils/text";
import { ROLES, TEAM_SIZE, type Composition } from "../utils/composition";
import type { Agent } from "../types/valorant";
import { AgentCard } from "./AgentCard";
import { AgentDetail } from "./AgentDetail";
import { EmptyState, ErrorState, LoadingGrid } from "./StatusViews";

interface Props {
  team: Composition;
  onToggleTeam: (id: string) => void;
}

export function AgentsView({ team, onToggleTeam }: Props) {
  const { status, data, error, retry } = useAsyncData(fetchAgents);
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<string>("");
  const [opened, setOpened] = useState<Agent | null>(null);

  const agents = useMemo(() => data ?? [], [data]);
  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return agents.filter((a) => (!role || a.role === role) && (!q || normalizeSearch(a.name).includes(q)));
  }, [agents, query, role]);

  const reset = () => {
    setQuery("");
    setRole("");
  };

  if (status === "loading") return <LoadingGrid label="Carregando agentes…" count={10} />;
  if (status === "error") return <ErrorState message={error} onRetry={retry} title="Não foi possível carregar os agentes" />;

  return (
    <section aria-labelledby="agents-heading">
      <div className="toolbar">
        <div>
          <h2 id="agents-heading">Agentes</h2>
          <p className="muted">{filtered.length} de {agents.length} agentes</p>
        </div>
        <label className="search">
          <span className="sr-only">Buscar agente</span>
          <input type="search" placeholder="Buscar agente…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <div className="chips" role="group" aria-label="Filtrar por função">
        <button type="button" className={`chip ${role === "" ? "active" : ""}`} onClick={() => setRole("")} aria-pressed={role === ""}>
          Todas
        </button>
        {ROLES.map((r) => (
          <button key={r} type="button" className={`chip ${role === r ? "active" : ""}`} onClick={() => setRole(r)} aria-pressed={role === r}>
            {r}
          </button>
        ))}
      </div>
      {agents.length === 0 ? (
        <EmptyState title="Nenhum agente disponível" description="A Valorant API não retornou agentes no momento." onReset={retry} resetLabel="Recarregar" />
      ) : filtered.length === 0 ? (
        <EmptyState title="Nenhum agente encontrado" description="Tente outro nome ou selecione outra função." onReset={reset} />
      ) : (
        <div className="grid">
          {filtered.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              selected={team.includes(agent.id)}
              teamFull={team.length >= TEAM_SIZE}
              onOpen={setOpened}
              onToggleTeam={onToggleTeam}
            />
          ))}
        </div>
      )}
      {opened && (
        <AgentDetail
          agent={opened}
          inTeam={team.includes(opened.id)}
          teamFull={team.length >= TEAM_SIZE}
          onClose={() => setOpened(null)}
          onToggleTeam={onToggleTeam}
        />
      )}
    </section>
  );
}
