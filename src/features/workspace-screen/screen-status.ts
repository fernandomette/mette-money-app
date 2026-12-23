import type { ScreenStateAction, ScreenStatus } from '@/components/ui';

/** Valores aceitos em `?estado=` nas telas do ambiente (Etapa 01, para revisar cada estado). */
export const simulatedStates = ['carregando', 'vazio', 'erro', 'sem-conexao', 'conflito', 'sem-acesso'] as const;
export type SimulatedState = (typeof simulatedStates)[number];

/** O que cada tela diz quando não há registros. */
export type EmptyText = { title: string; message: string; action?: ScreenStateAction };

export type ScreenStatusInput = {
  simulated: SimulatedState | undefined;
  /** A tela não tem nenhum registro para mostrar? */
  isEmpty: boolean;
  empty: EmptyText;
  onRetry: () => void;
  onSwitchWorkspace: () => void;
};

/**
 * Situação de uma tela do ambiente (card #13). Regra pura: o estado simulado vem primeiro;
 * sem ele, a tela sem registros fica "vazia" e a com registros fica "pronta".
 */
export function resolveWorkspaceScreenStatus(input: ScreenStatusInput): ScreenStatus {
  const { simulated, isEmpty, empty, onRetry, onSwitchWorkspace } = input;
  switch (simulated) {
    case 'carregando':
      return { kind: 'loading' };
    case 'erro':
      return { kind: 'error', action: { label: 'Tentar de novo', onPress: onRetry } };
    case 'sem-conexao':
      return { kind: 'offline', action: { label: 'Tentar de novo', onPress: onRetry } };
    case 'conflito':
      return { kind: 'conflict', action: { label: 'Recarregar', onPress: onRetry } };
    case 'sem-acesso':
      return { kind: 'forbidden', action: { label: 'Escolher outro ambiente', onPress: onSwitchWorkspace } };
    case 'vazio':
      return { kind: 'empty', ...empty };
    case undefined:
      return isEmpty ? { kind: 'empty', ...empty } : { kind: 'ready' };
  }
}
