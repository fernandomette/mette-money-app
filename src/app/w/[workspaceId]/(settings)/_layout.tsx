import { Stack } from 'expo-router';

// Quem abre uma seção pelo endereço direto também tem a lista embaixo, para o "Voltar" funcionar.
export const unstable_settings = { anchor: 'settings/index' };

/**
 * Grupo `(settings)` (não aparece na URL): Configurações e suas seções numa pilha própria, dentro
 * da casca do ambiente. Com a pilha, o Voltar do navegador e do Android sai da seção para a lista;
 * soltas entre as abas, voltariam sempre para o Início.
 */
export default function SettingsLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
