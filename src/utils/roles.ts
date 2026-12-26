export function roleClass(role: string): string {
  const map: Record<string, string> = {
    Duelista: "role-duelista",
    Iniciador: "role-iniciador",
    Controlador: "role-controlador",
    Sentinela: "role-sentinela",
  };
  return map[role] ?? "role-outro";
}
