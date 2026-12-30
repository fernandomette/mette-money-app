/**
 * DADOS FICTÍCIOS — planejamento de dezembro/2026 do ambiente `fixture-family` (Etapa 01),
 * no formato do protótipo 10.2 (Planejamento mensal e Receitas). Nenhum dado real.
 */
import type { Money } from '@/domain/money';

import { brl } from './money';

export type FixtureStatus = 'paid' | 'pending' | 'overdue' | 'received';

export type FixtureExpense = {
  id: string;
  name: string;
  amount: Money;
  status: FixtureStatus;
  /** Linha de apoio ("Vence 15/12"). */
  detail?: string;
};

/** Categoria com orçamento: o que foi gasto no cartão e pago direto consome o mesmo orçamento. */
export type FixtureBudget = {
  id: string;
  name: string;
  budget: Money;
  onCard: Money;
  paidDirectly: Money;
};

export type FixtureExpenseGroup = {
  id: string;
  title: string;
  expenses: readonly FixtureExpense[];
  budgets: readonly FixtureBudget[];
};

export const expenseGroups: readonly FixtureExpenseGroup[] = [
  {
    id: 'fixture-apartment',
    title: 'Apartamento',
    expenses: [
      { id: 'fixture-condo-fee', name: 'Condomínio', amount: brl(48000n), status: 'paid', detail: 'Pago em 05/12' },
      { id: 'fixture-electricity', name: 'Energia', amount: brl(18000n), status: 'pending', detail: 'Vence 15/12' },
    ],
    budgets: [
      {
        id: 'fixture-food-cleaning',
        name: 'Comida e Limpeza',
        budget: brl(120000n),
        onCard: brl(80000n),
        paidDirectly: brl(20000n),
      },
    ],
  },
];

/** Obrigações de meses anteriores ainda abertas: aparecem uma vez, sem duplicar (spec seção 4). */
export const previousPending: readonly FixtureExpense[] = [
  { id: 'fixture-internet-nov', name: 'Internet (novembro)', amount: brl(12000n), status: 'overdue', detail: 'Venceu 10/11' },
];

export const revenues: readonly FixtureExpense[] = [
  { id: 'fixture-salary', name: 'Salário', amount: brl(600000n), status: 'received', detail: 'Recebido em 05/12' },
  { id: 'fixture-extra', name: 'Receita extra', amount: brl(120000n), status: 'pending', detail: 'Previsto 20/12' },
];

/** Categorias para o formulário "Lançar". */
export const categories = [
  { value: 'fixture-apartment', label: 'Apartamento' },
  { value: 'fixture-food-cleaning', label: 'Comida e Limpeza' },
  { value: 'fixture-fuel', label: 'Combustível' },
  { value: 'fixture-pharmacy', label: 'Farmácia' },
  { value: 'fixture-salary', label: 'Salário' },
] as const;
