/**
 * Estado visual pedido pela URL (`?state=expired`), para revisar e testar cada estado direto.
 * Etapa 01 apenas: é só um seletor de tela, não carrega token nem segredo.
 */
import { useLocalSearchParams } from 'expo-router';

import { readState } from './read-state';

export function useUrlState<T extends string>(allowed: readonly T[]): T | undefined {
  const params = useLocalSearchParams<{ state?: string | string[] }>();
  return readState(params.state, allowed);
}
