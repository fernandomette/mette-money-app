import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';
import { Platform } from 'react-native';

/**
 * Nome da tela na aba do navegador ("Entrar · Mette Money", WCAG 2.4.2). Só na web.
 * Usa `useFocusEffect`, e não `useEffect`, porque a pilha mantém a tela anterior montada:
 * ao voltar, o título dela precisa ser posto de novo.
 */
export function useDocumentTitle(title: string) {
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'web') document.title = `${title} · Mette Money`;
    }, [title]),
  );
}
