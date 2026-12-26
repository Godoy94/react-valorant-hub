import { headDamage } from "../utils/weapons";
import { useMemo, useState } from "react";
import { fetchWeapons } from "../services/valorantApi";
import { useAsyncData } from "../hooks/useAsyncData";
import { formatCredits, formatNumber, normalizeSearch } from "../utils/text";
import type { Weapon } from "../types/valorant";
import { EmptyState, ErrorState, LoadingGrid } from "./StatusViews";

type SortKey = "cost" | "name" | "damage";

export function WeaponsView() {
  const { status, data, error, retry } = useAsyncData(fetchWeapons);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState<SortKey>("cost");
  const [compare, setCompare] = useState<string[]>([]);

  const weapons = useMemo(() => data ?? [], [data]);
  const categories = useMemo(() => [...new Set(weapons.map((w) => w.category))], [weapons]);

  const filtered = useMemo(() => {
    const q = normalizeSearch(query);
    const list = weapons.filter((w) => (!category || w.category === category) && (!q || normalizeSearch(w.name).includes(q)));
    return [...list].sort((a, b) => {
      if (sort === "name") return a.name.localeCompare(b.name, "pt-BR");
      if (sort === "damage") return headDamage(b) - headDamage(a);
      return (a.cost ?? 0) - (b.cost ?? 0);
    });
  }, [weapons, query, category, sort]);

  const toggleCompare = (id: string) => {
    setCompare((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length >= 3 ? c : [...c, id]));
  };

  const compared = compare.map((id) => weapons.find((w) => w.id === id)).filter((w): w is Weapon => Boolean(w));

  if (status === "loading") return <LoadingGrid label="Carregando armas…" count={8} />;
  if (status === "error") return <ErrorState message={error} onRetry={retry} title="Não foi possível carregar as armas" />;

  return (
    <section aria-labelledby="weapons-heading">
      <div className="toolbar">
        <div>
          <h2 id="weapons-heading">Armas</h2>
          <p className="muted">{filtered.length} de {weapons.length} armas</p>
        </div>
        <label className="search">
          <span className="sr-only">Buscar arma</span>
          <input type="search" placeholder="Buscar arma…" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <label className="select">
          <span>Ordenar</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as SortKey)}>
            <option value="cost">Preço</option>
            <option value="name">Nome</option>
            <option value="damage">Dano na cabeça</option>
          </select>
        </label>
      </div>
      <div className="chips" role="group" aria-label="Filtrar por categoria">
        <button type="button" className={`chip ${category === "" ? "active" : ""}`} onClick={() => setCategory("")} aria-pressed={category === ""}>
          Todas
        </button>
        {categories.map((c) => (
          <button key={c} type="button" className={`chip ${category === c ? "active" : ""}`} onClick={() => setCategory(c)} aria-pressed={category === c}>
            {c}
          </button>
        ))}
      </div>

      {compared.length > 0 && (
        <div className="compare" aria-label="Comparação de armas">
          <div className="compare-head">
            <h3>Comparação ({compared.length}/3)</h3>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setCompare([])}>Limpar comparação</button>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th scope="col">Atributo</th>
                  {compared.map((w) => <th key={w.id} scope="col">{w.name}</th>)}
                </tr>
              </thead>
              <tbody>
                <tr><th scope="row">Preço</th>{compared.map((w) => <td key={w.id}>{formatCredits(w.cost)}</td>)}</tr>
                <tr><th scope="row">Cadência</th>{compared.map((w) => <td key={w.id}>{formatNumber(w.fireRate, "/s")}</td>)}</tr>
                <tr><th scope="row">Pente</th>{compared.map((w) => <td key={w.id}>{formatNumber(w.magazineSize, "", 0)}</td>)}</tr>
                <tr><th scope="row">Recarga</th>{compared.map((w) => <td key={w.id}>{formatNumber(w.reloadTime, " s")}</td>)}</tr>
                <tr><th scope="row">Dano cabeça (0 m)</th>{compared.map((w) => <td key={w.id}>{formatNumber(headDamage(w), "", 0)}</td>)}</tr>
                <tr><th scope="row">Dano corpo (0 m)</th>{compared.map((w) => <td key={w.id}>{formatNumber(w.damageRanges[0]?.body ?? null, "", 0)}</td>)}</tr>
                <tr><th scope="row">Penetração</th>{compared.map((w) => <td key={w.id}>{w.penetration}</td>)}</tr>
              </tbody>
            </table>
          </div>
        </div>
      )}

      {weapons.length === 0 ? (
        <EmptyState title="Nenhuma arma disponível" description="A Valorant API não retornou armas no momento." onReset={retry} resetLabel="Recarregar" />
      ) : filtered.length === 0 ? (
        <EmptyState title="Nenhuma arma encontrada" description="Tente outro nome ou categoria." onReset={() => { setQuery(""); setCategory(""); }} />
      ) : (
        <div className="grid weapons-grid">
          {filtered.map((w) => (
            <article key={w.id} className={`tile weapon-card ${compare.includes(w.id) ? "is-selected" : ""}`} data-testid="weapon-card">
              <div className="weapon-top">
                <span className="weapon-cat">{w.category}</span>
                <span className="weapon-cost">{formatCredits(w.cost)}</span>
              </div>
              <div className="weapon-img">
                <img src={w.icon} alt={`Arma ${w.name}`} loading="lazy" />
              </div>
              <h3>{w.name}</h3>
              <dl className="stats">
                <div><dt>Cadência</dt><dd>{formatNumber(w.fireRate, "/s")}</dd></div>
                <div><dt>Pente</dt><dd>{formatNumber(w.magazineSize, "", 0)}</dd></div>
                <div><dt>Recarga</dt><dd>{formatNumber(w.reloadTime, " s")}</dd></div>
                <div><dt>Penetração</dt><dd>{w.penetration}</dd></div>
              </dl>
              {w.damageRanges.length > 0 && (
                <table className="damage-table">
                  <caption className="sr-only">Dano por distância de {w.name}</caption>
                  <thead>
                    <tr><th scope="col">Distância</th><th scope="col">Cabeça</th><th scope="col">Corpo</th><th scope="col">Perna</th></tr>
                  </thead>
                  <tbody>
                    {w.damageRanges.map((d) => (
                      <tr key={`${d.start}-${d.end}`}>
                        <td>{d.start}–{d.end} m</td>
                        <td>{formatNumber(d.head, "", 0)}</td>
                        <td>{formatNumber(d.body, "", 0)}</td>
                        <td>{formatNumber(d.leg, "", 0)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <button
                type="button"
                className={`btn btn-sm ${compare.includes(w.id) ? "btn-primary" : "btn-ghost"}`}
                onClick={() => toggleCompare(w.id)}
                disabled={!compare.includes(w.id) && compare.length >= 3}
                aria-pressed={compare.includes(w.id)}
              >
                {compare.includes(w.id) ? "✓ Comparando" : "Comparar"}
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
