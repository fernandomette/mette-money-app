import { router } from 'expo-router';
import { useState } from 'react';

import { AlertBanner, Button, FormErrorSummary, TextField, useZodForm } from '@/components/ui';

import { useUrlState } from './url-state';
import { newPasswordSchema, recoverSchema, minPasswordLength } from './schemas';
import { AuthLink, AuthLinks, AuthScreen } from './auth-screen';

const states = ['new-password', 'expired', 'invalid'] as const;

/**
 * /recover — recuperação de senha (spec seção 3, fluxo 6). Três momentos:
 * 1. pedir o link por e-mail (padrão);
 * 2. `?state=new-password`: quem abriu o link do e-mail escolhe a senha nova;
 * 3. `?state=expired` ou `?state=invalid`: o link não vale mais.
 */
export function RecoverScreen() {
  const state = useUrlState(states);
  // "Pedir novo link" a partir de um link vencido volta ao pedido, sem trocar de tela.
  const [askAgain, setAskAgain] = useState(false);

  if (state === 'new-password') return <NewPassword />;
  if ((state === 'expired' || state === 'invalid') && !askAgain) {
    return <InvalidLink state={state} onAskAgain={() => setAskAgain(true)} />;
  }
  return <RequestLink />;
}

function RequestLink() {
  const form = useZodForm(recoverSchema, { email: '' });
  const [sent, setSent] = useState(false);
  const send = form.handleSubmit(() => setSent(true));

  return (
    <AuthScreen title="Recuperar senha" subtitle="Informe o e-mail da sua conta. Enviaremos um link para criar uma senha nova.">
      {sent ? (
        // Mesma resposta para qualquer e-mail: não revela quem tem conta (spec seção 3, enumeração).
        <AlertBanner
          tone="success"
          title="Verifique seu e-mail"
          message="Se houver uma conta com esse e-mail, você vai receber um link para criar uma senha nova. O link vale por pouco tempo."
        />
      ) : null}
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
        onSubmitEditing={send}
      />
      <Button label={sent ? 'Enviar de novo' : 'Enviar link'} onPress={send} />
      <AuthLinks>
        <AuthLink href="/login" label="Voltar para o login" />
      </AuthLinks>
    </AuthScreen>
  );
}

function NewPassword() {
  const form = useZodForm(newPasswordSchema, { password: '', confirmation: '' });
  const save = form.handleSubmit(() => router.replace({ pathname: '/login', params: { state: 'password-reset' } }));

  return (
    <AuthScreen title="Criar senha nova">
      <FormErrorSummary messages={form.errorList.map((error) => error.message)} submitCount={form.submitCount} />
      <TextField
        label="Senha nova"
        hint={`Pelo menos ${minPasswordLength} caracteres.`}
        value={form.values.password}
        error={form.errors.password}
        onChangeText={(text) => form.setValue('password', text)}
        secureTextEntry
        autoComplete="new-password"
      />
      <TextField
        label="Repita a senha nova"
        value={form.values.confirmation}
        error={form.errors.confirmation}
        onChangeText={(text) => form.setValue('confirmation', text)}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={save}
      />
      <Button label="Salvar senha nova" onPress={save} />
    </AuthScreen>
  );
}

function InvalidLink({ state, onAskAgain }: { state: 'expired' | 'invalid'; onAskAgain: () => void }) {
  return (
    <AuthScreen title="Recuperar senha">
      {state === 'expired' ? (
        <AlertBanner tone="warning" title="Link expirado" message="Este link de recuperação venceu. Peça um novo link." />
      ) : (
        <AlertBanner
          tone="error"
          title="Link inválido"
          message="Este link de recuperação não vale mais: ele já foi usado ou está incompleto. Peça um novo link."
        />
      )}
      <Button label="Pedir novo link" onPress={onAskAgain} />
      <AuthLinks>
        <AuthLink href="/login" label="Voltar para o login" />
      </AuthLinks>
    </AuthScreen>
  );
}
