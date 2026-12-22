/**
 * Período de competência (mês/ano) das telas. Regra pura: sem React; quem chama informa a data.
 * O mês vai de 1 (janeiro) a 12 (dezembro), como as pessoas escrevem, não de 0 a 11 como o `Date`.
 */
export type Period = { readonly year: number; readonly month: number };

const monthNames = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

/** Nome do mês em português ("Dezembro"). Lança erro para mês fora de 1–12. */
export function monthName(month: number): string {
  const name = monthNames[month - 1];
  if (!Number.isInteger(month) || name === undefined) {
    throw new RangeError(`Mês inválido: ${month}. Use 1 a 12.`);
  }
  return name;
}

/** "Dezembro 2026": o texto do período no cabeçalho. */
export function formatPeriod(period: Period): string {
  return `${monthName(period.month)} ${period.year}`;
}

function isValid(year: number, month: number): boolean {
  return Number.isInteger(year) && year >= 1 && year <= 9999 && Number.isInteger(month) && month >= 1 && month <= 12;
}

/** Cria um período conferindo a faixa (card #18). */
export function period(year: number, month: number): Period {
  if (!isValid(year, month)) throw new RangeError(`Período inválido: ${year}-${month}.`);
  return { year, month };
}

/** "2026-12": texto para URL e API. O texto para pessoas é o `formatPeriod`. */
export function toPeriodKey({ year, month }: Period): string {
  return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;
}

/** Lê "2026-12". Devolve `null` para texto fora do formato (ex.: vindo da URL). */
export function parsePeriodKey(text: string): Period | null {
  const match = /^(\d{4})-(\d{2})$/.exec(text);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  return isValid(year, month) ? { year, month } : null;
}

export function nextPeriod({ year, month }: Period): Period {
  return month === 12 ? period(year + 1, 1) : period(year, month + 1);
}

export function previousPeriod({ year, month }: Period): Period {
  return month === 1 ? period(year - 1, 12) : period(year, month - 1);
}

/**
 * Mês em que uma data cai no fuso do ambiente (ex.: 31/12 às 22h em São Paulo ainda é dezembro,
 * mesmo que em UTC já seja janeiro).
 */
export function periodOf(date: Date, timeZone: string): Period {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: 'numeric' }).formatToParts(date);
  return period(
    Number(parts.find((p) => p.type === 'year')?.value),
    Number(parts.find((p) => p.type === 'month')?.value),
  );
}
