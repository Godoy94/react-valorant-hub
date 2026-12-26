/** Remove marcações da Valorant API, como `<whitebold>Wingman</>`. */
export function stripMarkup(text: string | null | undefined): string {
  if (!text) return "";
  return text
    .replace(/<\/?[^>]*>/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

/** Normaliza texto para busca sem diferenciar acentos/maiúsculas. */
export function normalizeSearch(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function formatCredits(cost: number | null): string {
  if (cost === null) return "—";
  if (cost === 0) return "Grátis";
  return `${cost.toLocaleString("pt-BR")} créditos`;
}

export function formatNumber(value: number | null, suffix = "", digits = 1): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toLocaleString("pt-BR", { maximumFractionDigits: digits })}${suffix}`;
}
