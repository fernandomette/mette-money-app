import { router } from 'expo-router';

import { ScreenState } from '@/components/ui';
import { FullScreen } from '@/features/workspaces/full-screen';

/** Endereço que não existe (404). Substitui a página padrão do Expo Router, que é em inglês. */
export default function NotFoundRoute() {
  return (
    <FullScreen title="Página não encontrada">
      <ScreenState
        kind="empty"
        title="Este endereço não existe"
        message="Confira o endereço digitado ou volte para a entrada do app."
        action={{ label: 'Ir para a entrada', onPress: () => router.replace('/') }}
      />
    </FullScreen>
  );
}
