// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createElement, useEffect, type EffectCallback, type ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { InviteScreen } from './invite-screen';
import { LoginScreen } from './login-screen';
import { RecoverScreen } from './recover-screen';
import { VerifyScreen } from './verify-screen';

// O Expo Router não roda fora do app: trocamos navegação, parâmetros e Link por versões simples.
const navigation = vi.hoisted(() => ({
  push: vi.fn(),
  replace: vi.fn(),
  params: {} as Record<string, string>,
}));

vi.mock('expo-router', () => ({
  router: { push: navigation.push, replace: navigation.replace },
  useLocalSearchParams: () => navigation.params,
  useFocusEffect: (effect: EffectCallback) => useEffect(effect, [effect]),
  Link: ({ href, children }: { href: string; children: ReactNode }) => createElement('a', { href }, children),
}));

vi.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
}));

beforeEach(() => {
  navigation.push.mockReset();
  navigation.replace.mockReset();
  navigation.params = {};
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const button = (name: string) => screen.getByRole('button', { name });
const field = (name: string) => screen.getByLabelText(name);
const typeInto = (name: string, text: string) => fireEvent.change(field(name), { target: { value: text } });

describe('/login', () => {
  it('tem título, campos e os links de recuperação e convite', () => {
    render(<LoginScreen />);
    expect(screen.getByRole('heading', { level: 1, name: 'Entrar' })).toBeTruthy();
    expect(field('E-mail')).toBeTruthy();
    expect(field('Senha')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Esqueci minha senha' }).getAttribute('href')).toBe('/recover');
    expect(screen.getByRole('link', { name: 'Tenho um convite' }).getAttribute('href')).toBe('/invite');
  });

  it('envio vazio mostra o resumo de erros e não navega', () => {
    render(<LoginScreen />);
    fireEvent.click(button('Entrar'));
    expect(screen.getByRole('alert').textContent).toContain('Corrija 2 campos');
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it('e-mail válido segue para a verificação de dispositivo', () => {
    render(<LoginScreen />);
    typeInto('E-mail', 'pessoa@exemplo.com');
    typeInto('Senha', 'qualquer');
    fireEvent.click(button('Entrar'));
    expect(navigation.push).toHaveBeenCalledWith('/verify');
  });

  it('usuário inativo vê o aviso de contato com a administração', () => {
    render(<LoginScreen />);
    typeInto('E-mail', 'INATIVO@exemplo.com');
    typeInto('Senha', 'qualquer');
    fireEvent.click(button('Entrar'));
    expect(screen.getByRole('alert').textContent).toContain('Acesso temporariamente bloqueado');
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it('credenciais inválidas não dizem se o erro é do e-mail ou da senha', () => {
    render(<LoginScreen />);
    typeInto('E-mail', 'invalido@exemplo.com');
    typeInto('Senha', 'qualquer');
    fireEvent.click(button('Entrar'));
    expect(screen.getByRole('alert').textContent).toContain('E-mail ou senha incorretos');
  });

  it.each([
    ['session-expired', 'Sua sessão expirou'],
    ['password-reset', 'Senha redefinida'],
    ['inactive', 'Acesso temporariamente bloqueado'],
  ])('?state=%s mostra "%s"', (state, text) => {
    navigation.params = { state };
    render(<LoginScreen />);
    expect(screen.getByText(text, { exact: false })).toBeTruthy();
  });
});

describe('/recover', () => {
  it('pedido de link dá a mesma resposta para qualquer e-mail', () => {
    render(<RecoverScreen />);
    typeInto('E-mail', 'alguem@exemplo.com');
    fireEvent.click(button('Enviar link'));
    expect(screen.getByRole('status').textContent).toContain('Se houver uma conta com esse e-mail');
  });

  it.each([
    ['expired', 'Link expirado'],
    ['invalid', 'Link inválido'],
  ])('link %s pede um novo link e volta ao formulário', (state, title) => {
    navigation.params = { state };
    render(<RecoverScreen />);
    expect(screen.getByText(title, { exact: false })).toBeTruthy();
    fireEvent.click(button('Pedir novo link'));
    expect(field('E-mail')).toBeTruthy();
  });

  it('senha nova válida volta ao login com aviso de senha redefinida', () => {
    navigation.params = { state: 'new-password' };
    render(<RecoverScreen />);
    typeInto('Senha nova', 'senha-longa');
    typeInto('Repita a senha nova', 'senha-longa');
    fireEvent.click(button('Salvar senha nova'));
    expect(navigation.replace).toHaveBeenCalledWith({ pathname: '/login', params: { state: 'password-reset' } });
  });
});

describe('/invite', () => {
  it('mostra o convite fictício e segue para a verificação ao aceitar', () => {
    render(<InviteScreen />);
    expect(screen.getByText('Financeiro familiar')).toBeTruthy();
    typeInto('Senha', 'senha-longa');
    typeInto('Repita a senha', 'senha-longa');
    fireEvent.click(button('Aceitar convite'));
    expect(navigation.push).toHaveBeenCalledWith('/verify');
  });

  it('senhas diferentes marcam o campo de confirmação', () => {
    render(<InviteScreen />);
    typeInto('Senha', 'senha-longa');
    typeInto('Repita a senha', 'outra-senha');
    fireEvent.click(button('Aceitar convite'));
    expect(field('Repita a senha').getAttribute('aria-invalid')).toBe('true');
    expect(navigation.push).not.toHaveBeenCalled();
  });

  it.each([
    ['expired', 'Convite expirado'],
    ['invalid', 'Convite inválido'],
  ])('convite %s não mostra o formulário', (state, title) => {
    navigation.params = { state };
    render(<InviteScreen />);
    expect(screen.getByText(title, { exact: false })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Aceitar convite' })).toBeNull();
  });
});

describe('/verify', () => {
  it('código válido leva à escolha de ambiente', () => {
    render(<VerifyScreen />);
    typeInto('Código de segurança', '123456');
    fireEvent.click(button('Validar acesso'));
    expect(navigation.replace).toHaveBeenCalledWith('/workspaces');
  });

  it.each([
    ['000000', 'Código incorreto'],
    ['111111', 'Código expirado'],
  ])('código fictício %s mostra "%s"', (code, title) => {
    render(<VerifyScreen />);
    typeInto('Código de segurança', code);
    fireEvent.click(button('Validar acesso'));
    expect(screen.getByText(title, { exact: false })).toBeTruthy();
    expect(navigation.replace).not.toHaveBeenCalled();
  });

  it('reenviar confirma o envio e bloqueia o botão até a espera acabar', () => {
    vi.useFakeTimers();
    render(<VerifyScreen />);
    fireEvent.click(button('Reenviar código'));
    expect(screen.getByRole('status').textContent).toContain('Código reenviado');
    expect(button('Reenviar código').getAttribute('aria-disabled')).toBe('true');
    expect(screen.getByText('Você pode pedir outro código em 30 s.')).toBeTruthy();

    for (let second = 0; second < 30; second++) {
      act(() => {
        vi.advanceTimersByTime(1000);
      });
    }
    expect(button('Reenviar código').getAttribute('aria-disabled')).not.toBe('true');
    expect(screen.queryByText(/Você pode pedir outro código/)).toBeNull();
  });
});
