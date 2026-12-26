import { describe, expect, it } from 'vitest';

import * as fixtures from '@/fixtures';
import {
  accounts,
  activeWorkspace,
  billingGroups,
  categories,
  expenseGroups,
  findWorkspace,
  previousPending,
  revenues,
} from '@/fixtures';
import * as workspaceFixtures from '@/fixtures/workspaces';

const { workspaceScenarios } = workspaceFixtures;

// Garante que as fixtures continuam claramente fictícias (roadmap seção 3, item 6).
describe('fixtures fictícias', () => {
  const ids = [
    activeWorkspace.id,
    ...accounts.map((a) => a.id),
    ...billingGroups.flatMap((g) => [g.id, ...g.cards.map((c) => c.id)]),
    ...expenseGroups.flatMap((g) => [g.id, ...g.expenses.map((e) => e.id), ...g.budgets.map((b) => b.id)]),
    ...previousPending.map((e) => e.id),
    ...revenues.map((r) => r.id),
  ];

  it('todos os ids começam com "ficticio-" e não se repetem', () => {
    for (const id of ids) expect(id).toMatch(/^ficticio-/);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('categorias do formulário também são marcadas como fictícias', () => {
    for (const category of categories) expect(category.value).toMatch(/^ficticio-/);
  });

  it('nenhum e-mail fora de exemplo.com nem número longo (cartão, conta ou documento)', () => {
    // Varre tudo o que os módulos exportam, então uma fixture nova já entra na conferência.
    // Valores em dinheiro são `bigint` e saem do texto; o que sobra não deve ter número longo.
    const text = JSON.stringify([fixtures, workspaceFixtures], (_key, value: unknown) =>
      typeof value === 'bigint' ? 'centavos' : value,
    );
    expect(text).toContain('Banco A');
    for (const email of text.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) ?? []) expect(email).toMatch(/@exemplo\.com$/);
    // Aceita separadores, para pegar também "1234 5678" e "123.456.789-00".
    expect(text).not.toMatch(/\d(?:[ .-]?\d){6,}/);
  });

  it('dinheiro sempre em centavos BRL (bigint), nunca número com vírgula', () => {
    const values = [
      ...accounts.map((a) => a.balance),
      ...billingGroups.flatMap((g) => g.cards.map((c) => c.pending)),
      ...revenues.map((r) => r.amount),
      ...previousPending.map((e) => e.amount),
      ...expenseGroups.flatMap((g) => [
        ...g.expenses.map((e) => e.amount),
        ...g.budgets.flatMap((b) => [b.budget, b.onCard, b.paidDirectly]),
      ]),
    ];
    for (const value of values) {
      expect(typeof value.amount).toBe('bigint');
      expect(value.currency).toBe('BRL');
    }
  });

  it('o ambiente aberto é um dos vínculos da tela de ambientes, com o mesmo nome', () => {
    expect(workspaceScenarios.varios.memberships).toContainEqual(
      expect.objectContaining({ workspaceId: activeWorkspace.id, workspaceName: activeWorkspace.name }),
    );
  });

  it('encontra o ambiente pelo id e devolve undefined para id desconhecido', () => {
    expect(findWorkspace('ficticio-familia')?.name).toBe('Financeiro familiar');
    expect(findWorkspace('outro')).toBeUndefined();
    expect(findWorkspace(undefined)).toBeUndefined();
  });
});
