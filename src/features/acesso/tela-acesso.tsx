import { Link, type Href } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useFocusRing } from '@/components/ui/use-focus-ring';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { minTouchTarget, radius, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

/** Coluna estreita: telas de acesso são curtas e linhas longas cansam a leitura. */
const larguraMaxima = 480;

export type TelaAcessoProps = {
  /** Título da tela. É o `h1` para o leitor de tela e o nome na aba do navegador. */
  title: string;
  /** Frase de apoio logo abaixo do título. */
  subtitle?: string;
  children: ReactNode;
};

/**
 * Moldura das telas de acesso (spec seção 10.1, `nav={false}`): sem barra de abas,
 * nome do app no topo, conteúdo centralizado e com rolagem. Nenhum dado financeiro aqui.
 */
export function TelaAcesso({ title, subtitle, children }: TelaAcessoProps) {
  const colors = useThemeColors();
  const insets = useSafeAreaInsets();
  useDocumentTitle(title);

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={[
        styles.content,
        { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.xl },
      ]}>
      <View role="main" style={styles.column}>
        <Text style={[styles.marca, { color: colors.action }]}>Mette Money</Text>
        <Text role="heading" aria-level={1} style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        {subtitle ? <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{subtitle}</Text> : null}
        {children}
      </View>
    </ScrollView>
  );
}

export type LinkAcessoProps = { href: Href; label: string };

/**
 * Link de texto entre as telas de acesso. Usa o `Link` do Expo Router, que na web vira `<a href>`:
 * abre com Enter pelo teclado e o leitor de tela anuncia "link". Área de toque de pelo menos
 * 44x44px e o mesmo contorno de foco dos botões.
 */
export function LinkAcesso({ href, label }: LinkAcessoProps) {
  const colors = useThemeColors();
  const { focusStyle, focusHandlers } = useFocusRing();
  return (
    <Link href={href} asChild>
      {/* Estilo em objeto único: o Slot do `asChild` perde estilos em lista (ver NavItem). */}
      <Pressable {...focusHandlers} style={StyleSheet.flatten([styles.link, focusStyle])}>
        <Text style={[styles.linkText, { color: colors.action }]}>{label}</Text>
      </Pressable>
    </Link>
  );
}

/** Linha com links lado a lado que quebra em telas estreitas. */
export function LinksAcesso({ children }: { children: ReactNode }) {
  return <View style={styles.links}>{children}</View>;
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, paddingHorizontal: spacing.lg, alignItems: 'center' },
  column: { width: '100%', maxWidth: larguraMaxima, gap: spacing.lg },
  marca: textStyles.bodyStrong,
  title: textStyles.title1,
  subtitle: textStyles.body,
  links: { flexDirection: 'row', flexWrap: 'wrap', columnGap: spacing.xl },
  link: { minWidth: minTouchTarget, minHeight: minTouchTarget, justifyContent: 'center', borderRadius: radius.sm },
  linkText: { ...textStyles.body, textDecorationLine: 'underline' },
});
