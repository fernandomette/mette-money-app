import { useLocalSearchParams } from 'expo-router';

import { SecurityPlaceholder } from '@/features/settings';

/**
 * /settings/security — placeholder identificado de "Dispositivos e segurança" (card #17).
 * `?ambiente=` só diz para qual lista de Configurações voltar; não dá acesso a nada.
 */
export default function SecurityRoute() {
  const { ambiente } = useLocalSearchParams<{ ambiente?: string | string[] }>();
  return <SecurityPlaceholder workspaceId={Array.isArray(ambiente) ? ambiente[0] : ambiente} />;
}
