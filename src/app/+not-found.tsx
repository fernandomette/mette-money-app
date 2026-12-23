import { router } from 'expo-router';

import { ScreenState } from '@/components/ui';
import { TelaCheia } from '@/features/ambientes/tela-cheia';

/** Endereço que não existe (404). Substitui a página padrão do Expo Router, que é em inglês. */
export default function NotFoundRoute() {
  return (
    <TelaCheia title="Página não encontrada">
      <ScreenState
        kind="empty"
        title="Este endereço não existe"
        message="Confira o endereço digitado ou volte para a entrada do app."
        action={{ label: 'Ir para a entrada', onPress: () => router.replace('/') }}
      />
    </TelaCheia>
  );
}
