/**
 * DADOS FICTÍCIOS — contas do ambiente `fixture-family` (Etapa 01). Nenhum dado real:
 * bancos "A/B/C" e valores inventados, escolhidos para o total bater com o protótipo 10.2.
 */
import type { Money } from '@/domain/money';

import { brl } from './money';

export type FixtureAccount = {
  id: string;
  name: string;
  kind: 'checking' | 'savings' | 'investment';
  balance: Money;
  /** Entra no "Saldo disponível"? Investimentos não entram (spec seção 6). */
  includeInAvailable: boolean;
};

export const accounts: readonly FixtureAccount[] = [
  { id: 'fixture-bank-a', name: 'Banco A', kind: 'checking', balance: brl(420000n), includeInAvailable: true },
  { id: 'fixture-bank-b', name: 'Banco B', kind: 'checking', balance: brl(310000n), includeInAvailable: true },
  { id: 'fixture-bank-c', name: 'Banco C', kind: 'savings', balance: brl(115000n), includeInAvailable: true },
  {
    id: 'fixture-savings',
    name: 'Reserva de emergência',
    kind: 'investment',
    balance: brl(1200000n),
    includeInAvailable: false,
  },
];
