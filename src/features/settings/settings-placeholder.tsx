import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { ScreenContainer } from '@/components/shell/screen-container';
import { useShell } from '@/components/shell/shell-context';
import { AlertBanner, Button } from '@/components/ui';
import { TelaCheia } from '@/features/ambientes/tela-cheia';
import { spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

import { getSettingsSection, settingsHref, switchWorkspaceHref, type SettingsSectionId } from './sections';

/**
 * Placeholder identificado de uma seção do ambiente (Etapa 01), dentro da casca do app.
 * O "Voltar" vai sempre para a lista (`dismissTo` fecha a seção até chegar nela).
 */
export function SettingsPlaceholder({ section }: { section: Exclude<SettingsSectionId, 'security'> }) {
  const router = useRouter();
  const shell = useShell();

  return (
    <ScreenContainer title={getSettingsSection(section).title}>
      <PlaceholderContent
        section={section}
        backLabel="Voltar para Configurações"
        onBack={() => {
          shell.requestHeadingFocus();
          router.dismissTo(settingsHref(shell.workspace.id));
        }}
      />
    </ScreenContainer>
  );
}

/**
 * Placeholder de "Dispositivos e segurança": é da conta do usuário, não de um ambiente (spec
 * seção 11), por isso fica em tela cheia, sem o menu do ambiente. `workspaceId` é o ambiente de
 * onde a pessoa veio; sem ele, a saída é a escolha de ambiente.
 */
export function SecurityPlaceholder({ workspaceId }: { workspaceId?: string }) {
  const router = useRouter();
  const { title } = getSettingsSection('security');

  // Dentro da casca quem troca o título do navegador é o ScreenContainer; aqui é a própria tela.
  useFocusEffect(
    useCallback(() => {
      if (Platform.OS === 'web') document.title = `${title} · Mette Money`;
    }, [title]),
  );

  return (
    <TelaCheia title={title}>
      <PlaceholderContent
        section="security"
        backLabel={workspaceId ? 'Voltar para Configurações' : 'Escolher ambiente'}
        // dismissTo: fecha esta tela e mostra a lista que está embaixo; se não houver, abre a lista.
        onBack={() => router.dismissTo(workspaceId ? settingsHref(workspaceId) : switchWorkspaceHref)}
      />
    </TelaCheia>
  );
}

type PlaceholderContentProps = { section: SettingsSectionId; backLabel: string; onBack: () => void };

/** Aviso "Em construção" com a etapa, o que a seção vai ter e a volta. Sem nenhum dado. */
function PlaceholderContent({ section, backLabel, onBack }: PlaceholderContentProps) {
  const colors = useThemeColors();
  const { etapa, plannedContent } = getSettingsSection(section);

  return (
    <View testID={`placeholder-${section}`} style={styles.stack}>
      <AlertBanner
        tone="info"
        title="Em construção"
        message={`Esta seção chega na ${etapa}. Por enquanto não há dados aqui.`}
      />
      <Text style={[styles.label, { color: colors.text }]}>O que vai ter aqui:</Text>
      <View role="list">
        {plannedContent.map((item) => (
          <Text key={item} role="listitem" style={[styles.item, { color: colors.text }]}>
            {`• ${item}`}
          </Text>
        ))}
      </View>
      <View style={styles.actions}>
        <Button label={backLabel} variant="secondary" onPress={onBack} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stack: { gap: spacing.md },
  label: textStyles.bodyStrong,
  item: textStyles.body,
  actions: { flexDirection: 'row' },
});
