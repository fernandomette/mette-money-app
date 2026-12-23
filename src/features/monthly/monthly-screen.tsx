import { useRouter } from 'expo-router';

import { useShell } from '@/components/shell/shell-context';
import { Button, ListItem, Panel, SectionHeader } from '@/components/ui';
import { formatAmount, formatMoney, subtract } from '@/domain/money';
import { WorkspaceScreen } from '@/features/workspace-screen/workspace-screen';
import { expenseGroups, previousPending, revenues } from '@/fixtures';

import { statusBadge } from './status';

/** Aba Mensal (protótipo 10.2 "Planejamento mensal" e "Receitas"), com dados fictícios. */
export function MonthlyScreen() {
  const router = useRouter();
  const shell = useShell();
  const openNewEntry = () => {
    shell.requestHeadingFocus();
    router.navigate(`/w/${shell.workspace.id}/new`);
  };

  return (
    <WorkspaceScreen
      title="Mensal"
      isEmpty={expenseGroups.length + previousPending.length + revenues.length === 0}
      empty={{
        title: 'Nenhuma despesa ou receita no mês',
        message: 'O planejamento do mês aparece aqui.',
        action: { label: 'Adicionar despesa ou receita', onPress: openNewEntry },
      }}>
      <SectionHeader title="Despesas" />
      {expenseGroups.map((group) => (
        <Panel key={group.id} title={group.title}>
          {group.expenses.map((expense) => (
            <ListItem
              key={expense.id}
              title={expense.name}
              detail={expense.detail}
              value={formatMoney(expense.amount)}
              status={statusBadge(expense.status)}
            />
          ))}
          {group.budgets.map((budget) => {
            // Livre = orçamento - (gasto no cartão + pago direto): o orçamento não é obrigação extra.
            const free = subtract(subtract(budget.budget, budget.onCard), budget.paidDirectly);
            return (
              <ListItem
                key={budget.id}
                title={budget.name}
                detail={`Orçamento ${formatAmount(budget.budget)} · Cartão ${formatAmount(budget.onCard)} · Livre ${formatAmount(free)}`}
                value={`${formatMoney(budget.paidDirectly)} pagos`}
              />
            );
          })}
        </Panel>
      ))}

      <Panel title="Pendências anteriores" detail="Aparecem aqui uma vez, sem duplicar a obrigação">
        {previousPending.map((expense) => (
          <ListItem
            key={expense.id}
            title={expense.name}
            detail={expense.detail}
            value={formatMoney(expense.amount)}
            status={statusBadge(expense.status)}
          />
        ))}
      </Panel>

      <SectionHeader title="Receitas" />
      <Panel>
        {revenues.map((revenue) => (
          <ListItem
            key={revenue.id}
            title={revenue.name}
            detail={revenue.detail}
            value={formatMoney(revenue.amount)}
            status={statusBadge(revenue.status)}
          />
        ))}
      </Panel>

      <Button
        label="Adicionar despesa ou receita"
        accessibilityHint="Abre a aba Lançar"
        onPress={openNewEntry}
      />
    </WorkspaceScreen>
  );
}
