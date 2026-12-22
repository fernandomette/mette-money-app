import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { ScreenContainer } from '@/components/shell/screen-container';
import { useShell } from '@/components/shell/shell-context';
import { ConfirmDialog, ListItem, SectionHeader } from '@/components/ui';

import { settingsSectionHref, settingsSections, signedOutHref, switchWorkspaceHref } from './sections';

/**
 * Tela de Configurações (card #17, spec seção 10.5): ponto de entrada para administrar o
 * ambiente e o usuário. Cada linha é um botão com "›" (toque, Enter, Espaço e leitor de tela).
 * Na Etapa 01 não há sessão real: "Sair" só confirma e volta para a tela de entrada.
 */
export function SettingsScreen() {
  const router = useRouter();
  const shell = useShell();
  const [confirmingSignOut, setConfirmingSignOut] = useState(false);

  return (
    <ScreenContainer title="Configurações">
      <View testID="lista-configuracoes">
        {settingsSections.map((section) => (
          <ListItem
            key={section.id}
            title={section.title}
            detail={section.detail}
            onPress={() => {
              // A próxima tela da casca (a seção ou, na volta, esta lista) leva o foco ao título.
              shell.requestHeadingFocus();
              router.push(settingsSectionHref(section.id, shell.workspace.id));
            }}
          />
        ))}
      </View>

      <View>
        <SectionHeader title="Sessão" />
        <ListItem
          title="Trocar ambiente"
          detail="Escolher outro ambiente financeiro"
          onPress={() => router.push(switchWorkspaceHref)}
        />
        <ListItem
          title="Sair"
          detail="Encerrar o acesso neste dispositivo"
          onPress={() => setConfirmingSignOut(true)}
        />
      </View>

      <ConfirmDialog
        visible={confirmingSignOut}
        title="Sair do Mette Money?"
        message="Você vai precisar entrar de novo neste dispositivo."
        confirmLabel="Sair"
        cancelLabel="Continuar aqui"
        // Sair não apaga dados: botão na cor de ação, não na de perigo.
        destructive={false}
        onCancel={() => setConfirmingSignOut(false)}
        onConfirm={() => {
          setConfirmingSignOut(false);
          // replace: a tela de entrada toma o lugar do ambiente na pilha, sem empilhar por cima.
          router.replace(signedOutHref);
        }}
      />
    </ScreenContainer>
  );
}
