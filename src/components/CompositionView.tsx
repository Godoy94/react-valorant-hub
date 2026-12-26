import { useMemo, useState } from "react";
import { fetchAgents } from "../services/valorantApi";
import { useAsyncData } from "../hooks/useAsyncData";
import { ROLES, TEAM_SIZE, analyzeComposition, countRoles, type Composition } from "../utils/composition";
import { roleClass } from "../utils/roles";
import { EmptyState, ErrorState, LoadingGrid } from "./StatusViews";

interface Props {
  team: Composition;
  onToggleTeam: (id: string) => void;
  onClear: () => void;
}

export function CompositionView({ team, onToggleTeam, onClear }: Props) {
  const { status, data, error, retry } = useAsyncData(fetchAgents);
  const [copied, setCopied] = useState(false);
  const agents = useMemo(() => data ?? [], [data]);
  const members = team.map((id) => agents.find((a) => a.id === id)).filter((a) => Boolean(a));
  const analysis = analyzeComposition(team, agents);
  const counts = countRoles(team, agents);

  const copySummary = async () => {
    const text = `Composição Valorant: ${members.map((a) => `${a!.name} (${a!.role})`).join(", ") || "vazia"}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (status === "loading") return <LoadingGrid label="Carregando composição…" count={5} />;
  if (status === "error") return <ErrorState message={error} onRetry={retry} title="Não foi possível carregar os agentes" />;

  return (
    <section aria-labelledby="comp-heading" className="composition">
      <div className="toolbar">
        <div>
          <h2 id="comp-heading">Montador de composição</h2>
          <p className="muted">Sua equipe fica salva automaticamente neste navegador.</p>
        </div>
        <div className="toolbar-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={copySummary} disabled={team.length === 0}>
            {copied ? "✓ Copiado" : "Copiar composição"}
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClear} disabled={team.length === 0}>
            Limpar equipe
          </button>
        </div>
      </div>

      <div className="team-slots" aria-label={`Equipe com ${team.length} de ${TEAM_SIZE} agentes`}>
        {Array.from({ length: TEAM_SIZE }, (_, i) => {
          const agent = members[i];
          return agent ? (
            <div key={agent.id} className="slot filled" data-testid="team-slot">
              <img src={agent.portrait || agent.icon} alt={`${agent.name} na equipe`} />
              <strong>{agent.name}</strong>
              <span className={`role-pill ${roleClass(agent.role)}`}>{agent.role}</span>
              <button type="button" className="slot-remove" onClick={() => onToggleTeam(agent.id)} aria-label={`Remover ${agent.name} da equipe`}>
                ✕
              </button>
            </div>
          ) : (
            <div key={`empty-${i}`} className="slot empty" data-testid="team-slot-empty">
              <span aria-hidden="true">+</span>
              <small>Vaga {i + 1}</small>
            </div>
          );
        })}
      </div>

      <div className="analysis">
        <div className="score-card">
          <span className="score-label">Equilíbrio</span>
          <strong className="score" data-testid="comp-score">{analysis.score}</strong>
          <span className="verdict">{analysis.verdict}</span>
          <div className="meter" aria-hidden="true"><span style={{ width: `${analysis.score}%` }} /></div>
        </div>
        <div className="roles-card">
          <h3 className="section-label">Funções na equipe</h3>
          <ul className="role-bars">
            {ROLES.map((r) => (
              <li key={r}>
                <span className={`role-pill ${roleClass(r)}`}>{r}</span>
                <div className="bar" aria-hidden="true"><span style={{ width: `${Math.min(100, ((counts[r] ?? 0) / 3) * 100)}%` }} /></div>
                <strong aria-label={`${counts[r] ?? 0} ${r}`}>{counts[r] ?? 0}</strong>
              </li>
            ))}
          </ul>
          <ul className="tips">
            {analysis.tips.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </div>

      <h3 className="section-label">Escolher agentes</h3>
      {agents.length === 0 ? (
        <EmptyState title="Nenhum agente disponível" description="A Valorant API não retornou agentes no momento." onReset={retry} resetLabel="Recarregar" />
      ) : (
        <div className="picker" role="group" aria-label="Escolher agentes para a equipe">
          {agents.map((a) => {
            const selected = team.includes(a.id);
            return (
              <button
                key={a.id}
                type="button"
                className={`pick ${selected ? "is-selected" : ""}`}
                onClick={() => onToggleTeam(a.id)}
                disabled={!selected && team.length >= TEAM_SIZE}
                aria-pressed={selected}
              >
                <img src={a.icon} alt="" width={44} height={44} />
                <span>{a.name}</span>
                <small className={roleClass(a.role)}>{a.role}</small>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
