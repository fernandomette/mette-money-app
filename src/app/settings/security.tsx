import { useLocalSearchParams } from 'expo-router';

import { SecurityPlaceholder } from '@/features/settings';

/**
 * /settings/security — placeholder identificado de "Dispositivos e segurança" (card #17).
 * `?workspace=` só diz para qual lista de Configurações voltar; não dá acesso a nada.
 */
export default function SecurityRoute() {
  const { workspace } = useLocalSearchParams<{ workspace?: string | string[] }>();
  return <SecurityPlaceholder workspaceId={Array.isArray(workspace) ? workspace[0] : workspace} />;
}
