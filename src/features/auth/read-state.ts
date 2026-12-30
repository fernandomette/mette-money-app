/** Lê `?state=` da URL e só aceita os valores previstos pela tela (o resto é ignorado). Função pura. */
export function readState<T extends string>(value: string | string[] | undefined, allowed: readonly T[]): T | undefined {
  const first = Array.isArray(value) ? value[0] : value;
  return allowed.find((option) => option === first);
}
