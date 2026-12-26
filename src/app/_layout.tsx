import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { AppProviders } from '@/services';

/**
 * Layout raiz: uma pilha de telas (Stack) sem cabeçalho nativo. Cada grupo de rotas decide
 * a própria navegação: `(acesso)` e `(ambientes)` são tela cheia, sem barra (spec seção 10.1,
 * `nav={false}`); `w/[workspaceId]` é o app de um ambiente, com cabeçalho e menu.
 * A tela de abertura (splash) some sozinha: o Expo Router a esconde quando a primeira tela fica pronta.
 *
 * `AppProviders` entrega os adaptadores e o cache do TanStack Query a todas as telas (card #18).
 */
export default function RootLayout() {
  // O hook do projeto (não o do react-native) começa em 'light' na web, igual ao HTML do servidor,
  // e só depois lê a preferência do navegador. Sem isso, quem usa tema escuro tem erro de hidratação.
  const colorScheme = useColorScheme();
  return (
    <AppProviders>
      <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
        <Stack screenOptions={{ headerShown: false }} />
      </ThemeProvider>
    </AppProviders>
  );
}
