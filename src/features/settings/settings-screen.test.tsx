// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ShellProvider } from '@/components/shell/shell-context';
import { activeWorkspace } from '@/fixtures';

import { SecurityPlaceholder, SettingsPlaceholder } from './settings-placeholder';
import { SettingsScreen } from './settings-screen';

// O roteador do Expo é trocado por funções espiãs: o teste confere para onde cada ação leva.
const router = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  dismissTo: vi.fn(),
}));
// No app, useFocusEffect roda quando a tela aparece; aqui, quando é montada.
vi.mock('expo-router', async () => {
  const { useEffect } = await import('react');
  return { useRouter: () => router, useFocusEffect: useEffect };
});
// Fora do app não há o provedor de área segura; nos testes as margens são zero.
vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
}));

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

/** Desenha a tela dentro da casca do app, com o ambiente fictício. */
const renderInShell = (children: ReactNode) =>
  render(<ShellProvider workspace={activeWorkspace}>{children}</ShellProvider>);

describe('SettingsScreen', () => {
  it('mostra o título e as oito linhas como botões, com nome e descrição', () => {
    renderInShell(<SettingsScreen />);

    expect(screen.getByRole('heading', { level: 1, name: 'Configurações' })).toBeInTheDocument();
    const nomes = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'));
    expect(nomes).toEqual([
      'Ambiente e membros, Dados do ambiente, membros e convites',
      'Categorias e recorrências, Categorias de gastos e lançamentos que se repetem',
      'Dispositivos e segurança, Dispositivos conectados, senha e eventos de segurança',
      'Alertas e e-mail, Quais avisos receber e por onde',
      'Backup e recuperação, Exportar e restaurar os dados do ambiente',
      'Relatórios e histórico, Relatórios por período e histórico de alterações',
      'Trocar ambiente, Escolher outro ambiente financeiro',
      'Sair, Encerrar o acesso neste dispositivo',
    ]);
  });

  it('abre cada seção pelo clique', async () => {
    const user = userEvent.setup();
    renderInShell(<SettingsScreen />);

    await user.click(screen.getByRole('button', { name: /^Ambiente e membros/ }));
    await user.click(screen.getByRole('button', { name: /^Dispositivos e segurança/ }));
    await user.click(screen.getByRole('button', { name: /^Trocar ambiente/ }));

    expect(router.push.mock.calls).toEqual([
      ['/w/ficticio-familia/settings/members'],
      ['/settings/security?ambiente=ficticio-familia'],
      ['/workspaces?trocar=1'],
    ]);
  });

  it('abre a seção pelo teclado, com Enter e com Espaço', async () => {
    const user = userEvent.setup();
    renderInShell(<SettingsScreen />);

    screen.getByRole('button', { name: /^Backup e recuperação/ }).focus();
    await user.keyboard('{Enter}');
    screen.getByRole('button', { name: /^Relatórios e histórico/ }).focus();
    await user.keyboard(' ');

    expect(router.push.mock.calls).toEqual([['/w/ficticio-familia/backups'], ['/w/ficticio-familia/reports']]);
  });

  it('Sair pede confirmação; "Continuar aqui" não sai', async () => {
    const user = userEvent.setup();
    renderInShell(<SettingsScreen />);

    await user.click(screen.getByRole('button', { name: /^Sair/ }));
    const dialogo = await screen.findByRole('dialog', { name: 'Sair do Mette Money?' });
    expect(dialogo).toHaveAccessibleDescription('Você vai precisar entrar de novo neste dispositivo.');

    await user.click(screen.getByRole('button', { name: 'Continuar aqui' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(router.replace).not.toHaveBeenCalled();
  });

  it('confirmar Sair troca a tela pela de entrada (sem voltar para cá)', async () => {
    const user = userEvent.setup();
    renderInShell(<SettingsScreen />);

    await user.click(screen.getByRole('button', { name: /^Sair/ }));
    await user.click(await screen.findByRole('button', { name: 'Sair' }));

    expect(router.replace).toHaveBeenCalledWith('/login');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});

describe('SettingsPlaceholder', () => {
  it('identifica a seção, avisa que está em construção e lista o que virá', () => {
    renderInShell(<SettingsPlaceholder section="backups" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Backup e recuperação' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Em construção');
    expect(screen.getByRole('status')).toHaveTextContent('Etapa 08');
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('"Voltar para Configurações" leva à lista do ambiente', async () => {
    const user = userEvent.setup();
    renderInShell(<SettingsPlaceholder section="members" />);

    await user.click(screen.getByRole('button', { name: 'Voltar para Configurações' }));

    expect(router.dismissTo).toHaveBeenCalledWith('/w/ficticio-familia/settings');
  });
});

describe('SecurityPlaceholder (fora do ambiente)', () => {
  it('volta para a lista do ambiente de origem', async () => {
    const user = userEvent.setup();
    render(<SecurityPlaceholder workspaceId="ficticio-familia" />);

    expect(screen.getByRole('heading', { level: 1, name: 'Dispositivos e segurança' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Voltar para Configurações' }));

    expect(router.dismissTo).toHaveBeenCalledWith('/w/ficticio-familia/settings');
  });

  it('sem ambiente conhecido, a saída é a escolha de ambiente', async () => {
    const user = userEvent.setup();
    render(<SecurityPlaceholder />);

    await user.click(screen.getByRole('button', { name: 'Escolher ambiente' }));

    expect(router.dismissTo).toHaveBeenCalledWith('/workspaces?trocar=1');
  });
});
