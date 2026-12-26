import type { Agent } from "../types/valorant";
import { roleClass } from "../utils/roles";

interface Props {
  agent: Agent;
  selected: boolean;
  teamFull: boolean;
  onOpen: (agent: Agent) => void;
  onToggleTeam: (agentId: string) => void;
}

export function AgentCard({ agent, selected, teamFull, onOpen, onToggleTeam }: Props) {
  const gradient = agent.colors.length >= 2 ? `linear-gradient(160deg, ${agent.colors[0]}, ${agent.colors[1]})` : undefined;
  return (
    <article className={`tile agent-card ${selected ? "is-selected" : ""}`} data-testid="agent-card">
      <button type="button" className="agent-open" onClick={() => onOpen(agent)} aria-label={`Ver detalhes de ${agent.name}`}>
        <div className="agent-art" style={{ background: gradient }}>
          {agent.background && <img className="agent-bg" src={agent.background} alt="" loading="lazy" />}
          <img className="agent-portrait" src={agent.portrait || agent.icon} alt={`Retrato de ${agent.name}`} loading="lazy" />
        </div>
        <div className="agent-meta">
          <h3>{agent.name}</h3>
          <span className={`role-pill ${roleClass(agent.role)}`}>
            {agent.roleIcon && <img src={agent.roleIcon} alt="" width={14} height={14} />}
            {agent.role}
          </span>
        </div>
      </button>
      <button
        type="button"
        className={`btn btn-team ${selected ? "is-on" : ""}`}
        onClick={() => onToggleTeam(agent.id)}
        disabled={!selected && teamFull}
        aria-pressed={selected}
      >
        {selected ? "✓ Na equipe" : teamFull ? "Equipe cheia" : "+ Equipe"}
      </button>
    </article>
  );
}
