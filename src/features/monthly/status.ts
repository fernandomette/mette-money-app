import type { StatusBadgeProps } from '@/components/ui';
import type { FixtureStatus } from '@/fixtures';

/** Selo de status das contas e receitas: sempre com texto, não só a cor. */
export function statusBadge(status: FixtureStatus): StatusBadgeProps {
  switch (status) {
    case 'paid':
      return { tone: 'success', label: 'Pago' };
    case 'received':
      return { tone: 'success', label: 'Recebido' };
    case 'pending':
      return { tone: 'warning', label: 'Pendente' };
    case 'overdue':
      return { tone: 'error', label: 'Vencido' };
  }
}
