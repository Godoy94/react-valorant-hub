interface LoadingProps {
  label?: string;
  count?: number;
}

export function LoadingGrid({ label = "Carregando…", count = 8 }: LoadingProps) {
  return (
    <div className="grid" role="status" aria-live="polite" aria-label={label}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="tile skeleton" aria-hidden="true">
          <div className="skeleton-img" />
          <div className="skeleton-line" />
          <div className="skeleton-line short" />
        </div>
      ))}
    </div>
  );
}

export function ErrorState({ message, onRetry, title = "Não foi possível carregar os dados" }: { message: string; onRetry: () => void; title?: string }) {
  return (
    <div className="state-box state-error" role="alert">
      <span className="state-icon" aria-hidden="true">⚠️</span>
      <h2>{title}</h2>
      <p>{message}</p>
      <button type="button" className="btn btn-primary" onClick={onRetry}>
        ↻ Tentar novamente
      </button>
    </div>
  );
}

export function EmptyState({ title, description, onReset, resetLabel = "Limpar filtros" }: { title: string; description: string; onReset?: () => void; resetLabel?: string }) {
  return (
    <div className="state-box" role="status">
      <span className="state-icon" aria-hidden="true">🔍</span>
      <h2>{title}</h2>
      <p>{description}</p>
      {onReset && (
        <button type="button" className="btn btn-ghost" onClick={onReset}>
          {resetLabel}
        </button>
      )}
    </div>
  );
}
