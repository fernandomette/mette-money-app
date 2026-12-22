import { describe, expect, it } from 'vitest';

import {
  formatPeriod,
  monthName,
  nextPeriod,
  parsePeriodKey,
  period,
  periodOf,
  previousPeriod,
  toPeriodKey,
} from './index';

describe('período', () => {
  it('escreve o mês e o ano como no cabeçalho', () => {
    expect(formatPeriod({ year: 2026, month: 12 })).toBe('Dezembro 2026');
    expect(formatPeriod({ year: 2027, month: 1 })).toBe('Janeiro 2027');
    expect(monthName(3)).toBe('Março');
  });

  it('recusa mês fora de 1 a 12', () => {
    expect(() => monthName(0)).toThrow(RangeError);
    expect(() => monthName(13)).toThrow(RangeError);
    expect(() => monthName(1.5)).toThrow(RangeError);
    expect(() => period(2026, 13)).toThrow(RangeError);
  });

  it('lê e escreve a chave "AAAA-MM"', () => {
    expect(parsePeriodKey('2026-12')).toEqual({ year: 2026, month: 12 });
    expect(toPeriodKey(period(2026, 3))).toBe('2026-03');
    for (const text of ['2026-13', '2026-00', '0000-01', '2026-1', 'dezembro', '', '2026-12-01']) {
      expect(parsePeriodKey(text)).toBeNull();
    }
  });

  it('avança e volta virando o ano', () => {
    expect(nextPeriod(period(2026, 12))).toEqual({ year: 2027, month: 1 });
    expect(nextPeriod(period(2026, 5))).toEqual({ year: 2026, month: 6 });
    expect(previousPeriod(period(2027, 1))).toEqual({ year: 2026, month: 12 });
  });

  it('usa o fuso do ambiente para decidir o mês', () => {
    // 01/01/2027 01:00 UTC = 31/12/2026 22:00 em São Paulo.
    const date = new Date(Date.UTC(2027, 0, 1, 1, 0));
    expect(periodOf(date, 'America/Sao_Paulo')).toEqual({ year: 2026, month: 12 });
    expect(periodOf(date, 'UTC')).toEqual({ year: 2027, month: 1 });
  });
});
