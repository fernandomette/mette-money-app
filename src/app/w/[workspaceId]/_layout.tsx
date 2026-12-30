import { router, useLocalSearchParams } from 'expo-router';

import { AppShell } from '@/components/shell/app-shell';
import { ScreenState } from '@/components/ui';
import { isActiveMembership } from '@/domain/workspace';
import { FullScreen } from '@/features/workspaces/full-screen';
import { switchWorkspaceHref } from '@/features/settings';
import { findWorkspace } from '@/fixtures';
import { workspaceScenarios } from '@/fixtures/workspaces';

/**
 * Layout das rotas de um ambiente (`/w/:id/...`, spec seção 11).
 * Nesta etapa o ambiente vem das fixtures fictícias; os adaptadores do card #18 trocam a fonte.
 * Id desconhecido: mostra "Sem acesso" e NENHUM dado financeiro (nem o menu do ambiente).
 * Ambiente da lista de `/workspaces` sem dados de exemplo: avisa isso, sem mostrar os dados de outro.
 */
export default function WorkspaceLayout() {
  const { workspaceId } = useLocalSearchParams<{ workspaceId: string }>();
  const workspace = findWorkspace(workspaceId);

  if (!workspace) return <WorkspaceUnavailable workspaceId={workspaceId} />;
  return <AppShell workspace={workspace} />;
}

function WorkspaceUnavailable({ workspaceId }: { workspaceId: string }) {
  const listed = workspaceScenarios.several.memberships.find(
    (membership) => membership.workspaceId === workspaceId && isActiveMembership(membership),
  );
  const action = { label: 'Escolher outro ambiente', onPress: () => router.replace(switchWorkspaceHref) };
  return (
    <FullScreen title="Ambiente indisponível">
      {listed ? (
        <ScreenState
          kind="empty"
          title={`${listed.workspaceName}: sem dados de exemplo`}
          message="Nesta etapa, só o ambiente Financeiro familiar tem dados fictícios."
          action={action}
        />
      ) : (
        <ScreenState
          kind="forbidden"
          title="Ambiente não encontrado"
          message="Este endereço não corresponde a um ambiente que você possa ver. Nenhum dado foi exibido."
          action={action}
          testID="workspace-not-found"
        />
      )}
    </FullScreen>
  );
}
