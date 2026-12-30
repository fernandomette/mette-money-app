/**
 * /workspaces — "Escolher ambiente" (spec seções 3, 10.1 e 11). DADOS FICTÍCIOS na Etapa 01.
 *
 * Regras visuais (spec seção 3, fluxo 2):
 * - zero vínculos: tela de convite/aguardo; com autorização de criação, convida a criar o primeiro;
 * - um vínculo: entrada direta (a menos que venha de "trocar ambiente", com `?switch=1`);
 * - vários vínculos: sempre escolher.
 * Só vínculos ativos aparecem; se todos estiverem bloqueados, vai para /inactive.
 */
import { Redirect, router, useLocalSearchParams } from 'expo-router';

import { Button, ListItem, Panel, ScreenState } from '@/components/ui';
import { decideWorkspaceEntry } from '@/domain/workspace';
import { useWorkspaceScenario } from '@/features/workspaces/scenario';
import { FullScreen } from '@/features/workspaces/full-screen';
import { accessRoutes, roleLabels, workspaceHomeHref } from '@/features/workspaces/texts';

export default function ChooseWorkspaceScreen() {
  const { name, scenario } = useWorkspaceScenario();
  const { switch: switchParam } = useLocalSearchParams<{ switch?: string }>();
  const entry = decideWorkspaceEntry(scenario);

  if (entry.kind === 'blocked') {
    return <Redirect href={{ pathname: '/inactive', params: { reason: entry.reason, scenario: name } }} />;
  }
  if (entry.kind === 'enter-directly' && switchParam !== '1') {
    return <Redirect href={workspaceHomeHref(entry.workspace.workspaceId)} />;
  }

  const workspaces =
    entry.kind === 'choose' ? entry.workspaces : entry.kind === 'enter-directly' ? [entry.workspace] : [];
  const createWorkspace = () => router.push({ pathname: '/workspaces/new', params: { scenario: name } });
  const openInvite = () => router.push(accessRoutes.invite);

  if (workspaces.length === 0) {
    return (
      <FullScreen title="Escolher ambiente">
        {scenario.canCreate ? (
          <ScreenState
            kind="empty"
            title="Crie seu primeiro ambiente"
            message="Você ainda não participa de nenhum ambiente, mas tem autorização para criar um."
            action={{ label: 'Criar ambiente', onPress: createWorkspace }}
            secondaryAction={{ label: 'Tenho um convite', onPress: openInvite }}
          />
        ) : (
          <ScreenState
            kind="empty"
            title="Aguardando convite"
            message="Você ainda não tem acesso a nenhum ambiente. Quando alguém convidar você, o ambiente aparece aqui."
            action={{ label: 'Tenho um convite', onPress: openInvite }}
            secondaryAction={{ label: 'Sair', onPress: () => router.replace(accessRoutes.login) }}
          />
        )}
      </FullScreen>
    );
  }

  const countText = workspaces.length === 1 ? 'Você tem acesso a 1 ambiente.' : `Você tem acesso a ${workspaces.length} ambientes.`;

  return (
    <FullScreen title="Escolher ambiente" subtitle={`${countText} Escolha em qual quer entrar.`}>
      <Panel title="Seus ambientes">
        {workspaces.map((workspace) => (
          <ListItem
            key={workspace.workspaceId}
            title={workspace.workspaceName}
            detail={roleLabels[workspace.role]}
            status={{ tone: 'success', label: 'Ativo' }}
            onPress={() => router.replace(workspaceHomeHref(workspace.workspaceId))}
          />
        ))}
      </Panel>
      {scenario.canCreate ? <Button variant="secondary" label="Criar ambiente" onPress={createWorkspace} /> : null}
    </FullScreen>
  );
}
