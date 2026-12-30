import { router } from 'expo-router';
import { useState } from 'react';

import { AlertBanner, Button, FormErrorSummary, TextField, useZodForm } from '@/components/ui';

import { invalidCredentialsEmail, inactiveEmail } from './fixtures';
import { useUrlState } from './url-state';
import { loginSchema } from './schemas';
import { AuthLink, AuthLinks, AuthScreen } from './auth-screen';

const states = ['inactive', 'invalid-credentials', 'session-expired', 'password-reset'] as const;
type LoginState = (typeof states)[number];

/**
 * /login — "Entrar" (spec 10.1). Etapa 01: só fluxo visual, sem autenticação.
 * Qualquer e-mail válido segue para a verificação de dispositivo, exceto os fictícios
 * de `fixtures.ts`, que mostram os estados "inativo" e "credenciais inválidas".
 */
export function LoginScreen() {
  const urlState = useUrlState(states);
  const [submitState, setSubmitState] = useState<LoginState>();
  const state = submitState ?? urlState;
  const form = useZodForm(loginSchema, { email: '', password: '' });

  const signIn = form.handleSubmit(({ email }) => {
    setSubmitState(undefined);
    if (email === inactiveEmail) return setSubmitState('inactive');
    if (email === invalidCredentialsEmail) return setSubmitState('invalid-credentials');
    router.push('/verify');
  });

  return (
    <AuthScreen title="Entrar">
      <LoginNotice state={state} />
      <FormErrorSummary messages={form.errorList.map((error) => error.message)} submitCount={form.submitCount} />
      <TextField
        label="E-mail"
        value={form.values.email}
        error={form.errors.email}
        onChangeText={(text) => form.setValue('email', text)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
        inputMode="email"
      />
      <TextField
        label="Senha"
        value={form.values.password}
        error={form.errors.password}
        onChangeText={(text) => form.setValue('password', text)}
        secureTextEntry
        autoComplete="current-password"
        onSubmitEditing={signIn}
      />
      <Button label="Entrar" onPress={signIn} />
      <AuthLinks>
        <AuthLink href="/recover" label="Esqueci minha senha" />
        <AuthLink href="/invite" label="Tenho um convite" />
      </AuthLinks>
    </AuthScreen>
  );
}

function LoginNotice({ state }: { state: LoginState | undefined }) {
  switch (state) {
    case 'inactive':
      return (
        <AlertBanner
          tone="error"
          title="Acesso temporariamente bloqueado"
          message="Entre em contato com a administração para solicitar reativação."
        />
      );
    case 'invalid-credentials':
      // Mensagem única para e-mail ou senha: não revela qual dos dois está errado.
      return <AlertBanner tone="error" title="E-mail ou senha incorretos" message="Confira os dados e tente de novo." />;
    case 'session-expired':
      return <AlertBanner tone="warning" title="Sua sessão expirou" message="Entre novamente para continuar." />;
    case 'password-reset':
      return <AlertBanner tone="success" title="Senha redefinida" message="Entre com a nova senha." />;
    case undefined:
      return null;
  }
}
