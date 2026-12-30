/**
 * /inactive — "Acesso inativo" (spec seções 3 e 10.1). O motivo vem de `?reason=`:
 * - usuario: usuário inativo, todos os ambientes bloqueados;
 * - vinculo: vínculo inativo, só aquele ambiente bloqueado;
 * - ambiente: ambiente inativo, bloqueado para todos os membros.
 * O alerta de "usuário inativo" na tela de login é do card #14; esta é a tela cheia.
 */
import { router, useLocalSearchParams } from 'expo-router';

import { Button, Panel } from '@/components/ui';
import { isActiveMembership, isInactiveReason, type InactiveReason } from '@/domain/workspace';
import { useWorkspaceScenario } from '@/features/workspaces/scenario';
import { FullScreen } from '@/features/workspaces/full-screen';
import { accessRoutes, inactiveTexts } from '@/features/workspaces/texts';

export default function InactiveAccessScreen() {
  const params = useLocalSearchParams<{ reason?: string | string[] }>();
  const value = Array.isArray(params.reason) ? params.reason[0] : params.reason;
  // Sem motivo válido, assume o caso mais restritivo.
  const reason: InactiveReason = isInactiveReason(value) ? value : 'user';
  const { name, scenario } = useWorkspaceScenario();
  const texts = inactiveTexts[reason];

  // Vínculo ou ambiente bloqueado não impede os outros ambientes do usuário.
  const hasOthers =
    reason !== 'user' && scenario.userStatus === 'active' && scenario.memberships.some(isActiveMembership);

  return (
    <FullScreen title="Acesso inativo">
      <Panel title={texts.title} detail={texts.message} testID="inactive-access" />
      {/* Etapa 01: "Sair" só navega; na Etapa 02 encerra a sessão de verdade. */}
      <Button label="Sair" onPress={() => router.replace(accessRoutes.login)} />
      {hasOthers ? (
        <Button
          variant="secondary"
          label="Escolher outro ambiente"
          onPress={() => router.replace({ pathname: '/workspaces', params: { scenario: name, switch: '1' } })}
        />
      ) : null}
    </FullScreen>
  );
}
