import { useRouter } from 'expo-router';

import { PanelGrid } from '@/components/shell/screen-container';
import { useShell } from '@/components/shell/shell-context';
import { Button, Panel } from '@/components/ui';
import { formatMoney } from '@/domain/money';
import { WorkspaceScreen } from '@/features/workspace-screen/workspace-screen';
import { accounts, billingGroups, expenseGroups, previousPending, revenues } from '@/fixtures';

import { dashboardSummary } from './dashboard-summary';

const summary = dashboardSummary({ accounts, billingGroups, expenseGroups, previousPending, revenues });

/** Aba Início (protótipo 10.2 "Dezembro 2026"): resumo do mês com dados fictícios. */
export function HomeScreen() {
  const router = useRouter();
  const shell = useShell();
  const openNewEntry = () => {
    shell.requestHeadingFocus();
    router.navigate(`/w/${shell.workspace.id}/new`);
  };
  const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? '' : 's'}`;

  return (
    <WorkspaceScreen
      title="Início"
      isEmpty={accounts.length + expenseGroups.length + revenues.length + billingGroups.length === 0}
      empty={{
        title: 'Nada para resumir ainda',
        message: 'O resumo do mês aparece depois do primeiro lançamento.',
        action: { label: 'Fazer um lançamento', onPress: openNewEntry },
      }}>
      <PanelGrid>
        {[
          <Panel
            key="disponivel"
            title="Saldo disponível"
            value={formatMoney(summary.available)}
            detail={`${plural(summary.availableAccounts, 'conta')} · investimentos ocultos`}
          />,
          <Panel
            key="receitas"
            title="Receitas recebidas"
            value={formatMoney(summary.revenuesReceived)}
            detail={`Previsto: ${formatMoney(summary.revenuesExpected)}`}
          />,
          <Panel
            key="despesas"
            title="Despesas pagas"
            value={formatMoney(summary.expensesPaid)}
            detail="Competência mensal"
          />,
          <Panel key="faturas" title="Faturas pendentes" value={formatMoney(summary.invoicesPending)} />,
          <Panel
            key="projetado"
            title="Saldo projetado"
            value={formatMoney(summary.projected)}
            detail="Disponível + a receber − a pagar"
          />,
        ]}
      </PanelGrid>
      <Button
        label="Conferir saldos"
        accessibilityHint="Abre a aba Contas"
        onPress={() => {
          shell.requestHeadingFocus();
          router.navigate(`/w/${shell.workspace.id}/accounts`);
        }}
      />
    </WorkspaceScreen>
  );
}
