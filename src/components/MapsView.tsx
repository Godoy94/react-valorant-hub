import { useMemo, useState } from "react";
import { fetchMaps } from "../services/valorantApi";
import { useAsyncData } from "../hooks/useAsyncData";
import { normalizeSearch } from "../utils/text";
import { EmptyState, ErrorState, LoadingGrid } from "./StatusViews";

export function MapsView() {
  const { status, data, error, retry } = useAsyncData(fetchMaps);
  const [query, setQuery] = useState("");
  const [sites, setSites] = useState("");

  const maps = useMemo(() => data ?? [], [data]);
  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    return maps.filter((m) => (!sites || m.sites === sites) && (!q || normalizeSearch(m.name).includes(q)));
  }, [maps, query, sites]);

  if (status === "loading") return <LoadingGrid label="Carregando mapas…" count={6} />;
  if (status === "error") return <ErrorState message={error} onRetry={retry} title="Não foi possível carregar os mapas" />;

  return (
    <section aria-labelledby="maps-heading">
      <div className="toolbar">
        <div>
          <h2 id="maps-heading">Mapas competitivos</h2>
          <p className="muted">{filtered.length} de {maps.length} mapas</p>
        </div>
        <label className="search">
          <span className="sr-only">Buscar mapa</span>
          <input type="search" placeholder="Buscar mapa…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>
      <div className="chips" role="group" aria-label="Filtrar por pontos de spike">
        {[["", "Todos"], ["Pontos A/B", "Pontos A/B"], ["Pontos A/B/C", "Pontos A/B/C"]].map(([value, label]) => (
          <button key={label} type="button" className={`chip ${sites === value ? "active" : ""}`} onClick={() => setSites(value)} aria-pressed={sites === value}>
            {label}
          </button>
        ))}
      </div>
      {maps.length === 0 ? (
        <EmptyState title="Nenhum mapa disponível" description="A Valorant API não retornou mapas no momento." onReset={retry} resetLabel="Recarregar" />
      ) : filtered.length === 0 ? (
        <EmptyState title="Nenhum mapa encontrado" description="Tente outro nome ou filtro de pontos." onReset={() => { setQuery(""); setSites(""); }} />
      ) : (
        <div className="grid maps-grid">
          {filtered.map((m) => (
            <article key={m.id} className="tile map-card" data-testid="map-card">
              <img src={m.splash} alt={`Mapa ${m.name}`} loading="lazy" />
              <div className="map-info">
                <h3>{m.name}</h3>
                <span className="badge">{m.sites}</span>
                {m.coordinates && <p className="muted small">📍 {m.coordinates}</p>}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
