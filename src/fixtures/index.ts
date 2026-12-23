/**
 * DADOS FICTÍCIOS da Etapa 01 (interface base). Importe daqui: `import { accounts } from '@/fixtures'`.
 *
 * Regras:
 * - nada aqui é dado real (bancos "A/B/C", "X/Y", titulares "A");
 * - ids começam com `ficticio-`;
 * - dinheiro sempre em centavos (`Money`, bigint), nunca número com vírgula;
 * - e-mails, se houver, só em `exemplo.com`; nenhum número de cartão, conta ou documento;
 * - só telas leem daqui; o ESLint barra `src/domain` e `src/services`.
 * `fixtures.test.ts` confere estas regras. As fixtures saem dos fluxos protegidos na Etapa 02.
 */
export { accounts, type FixtureAccount } from './accounts';
export { activeWorkspace, findWorkspace, type FixtureWorkspace } from './active-workspace';
export { billingGroups, invoiceTotal, type FixtureBillingGroup, type FixtureCard } from './cards';
export {
  categories,
  expenseGroups,
  previousPending,
  revenues,
  type FixtureBudget,
  type FixtureExpense,
  type FixtureExpenseGroup,
  type FixtureStatus,
} from './monthly';
