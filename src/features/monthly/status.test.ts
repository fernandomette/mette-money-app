import { describe, expect, it } from 'vitest';

import { statusBadge } from './status';

describe('selo de status das contas e receitas', () => {
  it.each([
    ['paid', 'success', 'Pago'],
    ['received', 'success', 'Recebido'],
    ['pending', 'warning', 'Pendente'],
    ['overdue', 'error', 'Vencido'],
  ] as const)('%s vira tom %s com o texto "%s"', (status, tone, label) => {
    expect(statusBadge(status)).toEqual({ tone, label });
  });
});
