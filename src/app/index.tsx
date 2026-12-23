import { Redirect } from 'expo-router';

/**
 * `/` — endereço principal. Leva ao login, a porta de entrada do app (spec seção 10.1).
 * Na Etapa 02, quem já tem sessão passa direto para a escolha de ambiente (card #22).
 */
export default function Index() {
  return <Redirect href="/login" />;
}
