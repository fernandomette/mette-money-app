import { PanelGrid } from '@/components/shell/screen-container';
import { Button, Panel } from '@/components/ui';
import { formatMoney } from '@/domain/money';
import { useGoToTab } from '@/features/workspace-screen/use-go-to-tab';
import { WorkspaceScreen } from '@/features/workspace-screen/workspace-screen';
import { accounts, billingGroups, expenseGroups, previousPending, revenues } from '@/fixtures';

import { dashboardSummary } from './dashboard-summary';

const summary = dashboardSummary({ accounts, billingGroups, expenseGroups, previousPending, revenues });

/** Aba Início (protótipo 10.2 "Dezembro 2026"): resumo do mês com dados fictícios. */
export function HomeScreen() {
  const goToTab = useGoToTab();
  const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

  return (
    <WorkspaceScreen
      title="Início"
      isEmpty={accounts.length + expenseGroups.length + revenues.length + billingGroups.length === 0}
      empty={{
        title: 'Nada para resumir ainda',
        message: 'O resumo do mês aparece depois do primeiro lançamento.',
        action: { label: 'Fazer um lançamento', onPress: () => goToTab('new') },
      }}>
      <PanelGrid>
        {[
          <Panel
            key="available"
            title="Saldo disponível"
            value={formatMoney(summary.available)}
            detail={`${plural(summary.availableAccounts, 'conta')} · investimentos ocultos`}
          />,
          <Panel
            key="revenues"
            title="Receitas recebidas"
            value={formatMoney(summary.revenuesReceived)}
            detail={`Previsto: ${formatMoney(summary.revenuesExpected)}`}
          />,
          <Panel
            key="expenses"
            title="Despesas pagas"
            value={formatMoney(summary.expensesPaid)}
            detail="Competência mensal"
          />,
          <Panel key="invoices" title="Faturas pendentes" value={formatMoney(summary.invoicesPending)} />,
          <Panel
            key="projected"
            title="Saldo projetado"
            value={formatMoney(summary.projected)}
            detail="Disponível + a receber − a pagar"
          />,
        ]}
      </PanelGrid>
      <Button
        label="Conferir saldos"
        accessibilityHint="Abre a aba Contas"
        onPress={() => goToTab('accounts')}
      />
    </WorkspaceScreen>
  );
}
