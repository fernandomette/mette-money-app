import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';

import { ScreenContainer } from '@/components/shell/screen-container';
import { useShell } from '@/components/shell/shell-context';
import { ScreenStateGate } from '@/components/ui';
import { useEstadoDaUrl } from '@/features/acesso/estado';
import { switchWorkspaceHref } from '@/features/settings/sections';
import { activeWorkspace } from '@/fixtures';

import { resolveWorkspaceScreenStatus, simulatedStates, type EmptyText } from './screen-status';

export type WorkspaceScreenProps = {
  title: string;
  /** `true` quando não há nenhum registro para mostrar. */
  isEmpty: boolean;
  /** Texto (e ação, se houver) da tela sem registros. */
  empty: EmptyText;
  children: ReactNode;
};

/**
 * Tela de uma aba do ambiente: moldura com título e os estados padronizados (card #13).
 * O título continua na tela em todos os estados; o conteúdo só é montado quando está pronto e
 * é do ambiente aberto.
 *
 * Etapa 01: os dados são fixtures, que nunca carregam nem falham, então `?estado=erro` (e os
 * outros de `simulatedStates`) mostra cada estado para revisão e testes.
 * TODO(#25): trocar `?estado=` pelo resultado do TanStack Query (`isPending` e
 * `screenKindForError(error)`) e `activeWorkspace.id` pelo ambiente dos dados recebidos.
 */
export function WorkspaceScreen({ title, isEmpty, empty, children }: WorkspaceScreenProps) {
  const router = useRouter();
  const shell = useShell();
  const status = resolveWorkspaceScreenStatus({
    simulated: useEstadoDaUrl(simulatedStates),
    isEmpty,
    empty,
    onRetry: () => {
      // O botão some junto com o aviso: o foco vai para o título, para o teclado não se perder.
      shell.focusHeading();
      router.setParams({ estado: undefined });
    },
    onSwitchWorkspace: () => router.replace(switchWorkspaceHref),
  });

  return (
    <ScreenContainer title={title}>
      <ScreenStateGate status={status} workspaceId={shell.workspace.id} dataWorkspaceId={activeWorkspace.id}>
        {children}
      </ScreenStateGate>
    </ScreenContainer>
  );
}
