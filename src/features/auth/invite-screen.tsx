import { router } from 'expo-router';

import { AlertBanner, Button, FormErrorSummary, Panel, TextField, useZodForm } from '@/components/ui';

import { fixtureInvitation } from './fixtures';
import { useUrlState } from './url-state';
import { inviteSchema, minPasswordLength } from './schemas';
import { AuthLink, AuthLinks, AuthScreen } from './auth-screen';

const states = ['expired', 'invalid'] as const;

/**
 * /invite — primeiro acesso por convite (spec seção 3, fluxos 1 e 3): ver o convite,
 * criar a senha e seguir para a verificação do navegador. Sem cadastro público.
 * `?state=expired` e `?state=invalid` mostram o convite que não vale mais.
 */
export function InviteScreen() {
  const state = useUrlState(states);
  const form = useZodForm(inviteSchema, { password: '', confirmation: '' });
  const accept = form.handleSubmit(() => router.push('/verify'));

  if (state) {
    return (
      <AuthScreen title="Convite">
        {state === 'expired' ? (
          <AlertBanner
            tone="warning"
            title="Convite expirado"
            message="Este convite venceu. Peça a quem convidou você para enviar um novo."
          />
        ) : (
          <AlertBanner
            tone="error"
            title="Convite inválido"
            message="Este convite não vale mais: ele já foi usado, foi cancelado ou o link está incompleto. Peça um novo convite."
          />
        )}
        <AuthLinks>
          <AuthLink href="/login" label="Ir para o login" />
        </AuthLinks>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen title="Aceitar convite" subtitle="Crie sua senha para entrar no ambiente.">
      <Panel
        title="Você foi convidado para"
        value={fixtureInvitation.workspace}
        detail={`${fixtureInvitation.email} · ${fixtureInvitation.role} · válido até ${fixtureInvitation.validUntil}`}
        testID="invitation-summary"
      />
      <FormErrorSummary messages={form.errorList.map((error) => error.message)} submitCount={form.submitCount} />
      <TextField
        label="Senha"
        hint={`Pelo menos ${minPasswordLength} caracteres.`}
        value={form.values.password}
        error={form.errors.password}
        onChangeText={(text) => form.setValue('password', text)}
        secureTextEntry
        autoComplete="new-password"
      />
      <TextField
        label="Repita a senha"
        value={form.values.confirmation}
        error={form.errors.confirmation}
        onChangeText={(text) => form.setValue('confirmation', text)}
        secureTextEntry
        autoComplete="new-password"
        onSubmitEditing={accept}
      />
      <Button label="Aceitar convite" onPress={accept} />
      <AuthLinks>
        <AuthLink href="/login" label="Já tenho conta" />
      </AuthLinks>
    </AuthScreen>
  );
}
