import { Link, usePathname, useSegments } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';

import { useFocusRing } from '@/components/ui/use-focus-ring';
import { useBreakpoint } from '@/hooks/use-breakpoint';
import { minTouchTarget, radius, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { useShell } from './shell-context';

/**
 * Entrada de Configurações no cabeçalho (card #17). Não é uma das cinco abas do menu (spec
 * seção 11), por isso fica aqui. É um link (`<a href>` na web). No celular mostra só o símbolo,
 * para caber em 320px; o leitor de tela sempre ouve "Configurações".
 */
export function SettingsLink() {
  const colors = useThemeColors();
  const shell = useShell();
  const compact = useBreakpoint() === 'mobile';
  const { focusStyle, focusHandlers } = useFocusRing();
  const href = `/w/${shell.workspace.id}/settings` as const;
  const active = usePathname() === href;
  const segments: string[] = useSegments();
  const insideSettings = segments.includes('(settings)');
  // Fora dos tipos do React Native, mas aceito na web (ver NavItem).
  const current = { 'aria-current': active ? 'page' : undefined };

  return (
    // dismissTo: de dentro de uma seção, volta para a lista em vez de empilhar outra igual.
    // Vindo de outra aba, é uma navegação comum (dismissTo não troca de aba).
    <Link href={href} dismissTo={insideSettings} asChild>
      <Pressable
        {...current}
        aria-label="Configurações"
        onPress={() => {
          if (!active) shell.requestHeadingFocus();
        }}
        {...focusHandlers}
        // Objeto único: o Slot do `asChild` perde estilos em lista (ver NavItem).
        style={StyleSheet.flatten([
          styles.link,
          { borderColor: active ? colors.accent : 'transparent' },
          // O contorno padrão é verde escuro e sumiria sobre a faixa da marca.
          focusStyle && { ...focusStyle, outlineColor: colors.accent },
        ])}>
        {/* \uFE0E: força o símbolo como texto (na cor do tema), não como emoji colorido. */}
        <Text aria-hidden style={[compact ? styles.icon : styles.label, { color: colors.onBrand }]}>
          {compact ? '⚙\uFE0E' : 'Configurações'}
        </Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  link: {
    minWidth: minTouchTarget,
    minHeight: minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderBottomWidth: 2,
    borderRadius: radius.sm,
    textDecorationLine: 'none',
  },
  icon: { fontSize: 24, lineHeight: 28 },
  label: textStyles.bodyStrong,
});
