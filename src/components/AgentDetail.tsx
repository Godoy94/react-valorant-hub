import { useEffect, useRef } from "react";
import type { Agent } from "../types/valorant";
import { roleClass } from "../utils/roles";

interface Props {
  agent: Agent;
  inTeam: boolean;
  teamFull: boolean;
  onClose: () => void;
  onToggleTeam: (agentId: string) => void;
}

export function AgentDetail({ agent, inTeam, teamFull, onClose, onToggleTeam }: Props) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal agent-detail"
        role="dialog"
        aria-modal="true"
        aria-labelledby="agent-detail-title"
        onClick={(e) => e.stopPropagation()}
      >
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Fechar detalhes">
          ✕
        </button>
        <div className="detail-hero" style={{ background: agent.colors.length >= 2 ? `linear-gradient(135deg, ${agent.colors[0]}, ${agent.colors[2] ?? agent.colors[1]})` : undefined }}>
          {agent.background && <img className="detail-bg" src={agent.background} alt="" />}
          <img className="detail-portrait" src={agent.portrait || agent.icon} alt={`Retrato de ${agent.name}`} />
          <div className="detail-title">
            <span className={`role-pill ${roleClass(agent.role)}`}>{agent.role}</span>
            <h2 id="agent-detail-title">{agent.name}</h2>
          </div>
        </div>
        <div className="detail-body">
          <p className="detail-desc">{agent.description}</p>
          {agent.roleDescription && <p className="detail-role-desc">{agent.roleDescription}</p>}
          <h3 className="section-label">Habilidades</h3>
          <ul className="ability-list">
            {agent.abilities.map((ab) => (
              <li key={ab.slot} className="ability">
                {ab.icon ? <img src={ab.icon} alt="" width={40} height={40} /> : <span className="ability-fallback" aria-hidden="true">◆</span>}
                <div>
                  <span className="ability-slot">{ab.slotLabel}</span>
                  <strong>{ab.name}</strong>
                  <p>{ab.description}</p>
                </div>
              </li>
            ))}
          </ul>
          <button
            type="button"
            className={`btn ${inTeam ? "btn-ghost" : "btn-primary"}`}
            onClick={() => onToggleTeam(agent.id)}
            disabled={!inTeam && teamFull}
          >
            {inTeam ? "Remover da equipe" : teamFull ? "Equipe cheia (5/5)" : "Adicionar à equipe"}
          </button>
        </div>
      </div>
    </div>
  );
}
