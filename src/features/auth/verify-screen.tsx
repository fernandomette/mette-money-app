import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Text } from 'react-native';

import { textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';
import { AlertBanner, Button, FormErrorSummary, TextField, useZodForm } from '@/components/ui';

import { expiredCode, invalidCode, maskedEmail, resendWaitSeconds } from './fixtures';
import { useUrlState } from './url-state';
import { verifySchema } from './schemas';
import { AuthLink, AuthLinks, AuthScreen } from './auth-screen';

const states = ['expired', 'invalid'] as const;
type Notice = (typeof states)[number] | 'resent';

/**
 * /verify — "Novo dispositivo" (spec 10.1 e seção 3, fluxo 4): código enviado ao e-mail
 * verificado e nome do dispositivo. Etapa 01: só visual. Qualquer código de 6 números passa,
 * exceto os fictícios de `fixtures.ts` (incorreto e expirado).
 */
export function VerifyScreen() {
  const urlState = useUrlState(states);
  const [submitNotice, setSubmitNotice] = useState<Notice | null>(null);
  const notice = submitNotice ?? urlState;
  const [wait, setWait] = useState(0);
  const colors = useThemeColors();
  const form = useZodForm(verifySchema, { code: '', device: 'Meu celular' });

  // Contagem regressiva do "Reenviar código" (spec: proteger contra abuso de envio).
  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  const verify = form.handleSubmit(({ code }) => {
    if (code === invalidCode) return setSubmitNotice('invalid');
    if (code === expiredCode) return setSubmitNotice('expired');
    // /workspaces decide a entrada: aguardar convite, entrar direto ou escolher o ambiente.
    router.replace('/workspaces');
  });

  function resend() {
    setSubmitNotice('resent');
    setWait(resendWaitSeconds);
  }

  return (
    <AuthScreen title="Novo dispositivo" subtitle={`Enviamos um código ao seu e-mail verificado (${maskedEmail}).`}>
      <VerificationNotice notice={notice} />
      <FormErrorSummary messages={form.errorList.map((error) => error.message)} submitCount={form.submitCount} />
      <TextField
        label="Código de segurança"
        hint="6 números, enviados por e-mail."
        value={form.values.code}
        error={form.errors.code}
        onChangeText={(text) => form.setValue('code', text)}
        keyboardType="number-pad"
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={7}
      />
      <TextField
        label="Nome do dispositivo"
        hint="Ajuda a reconhecer este acesso na lista de dispositivos."
        value={form.values.device}
        error={form.errors.device}
        onChangeText={(text) => form.setValue('device', text)}
        onSubmitEditing={verify}
      />
      <Button label="Validar acesso" onPress={verify} />
      <Button
        variant="secondary"
        label="Reenviar código"
        disabled={wait > 0}
        onPress={resend}
      />
      {/* Fora de região viva: o leitor de tela não anuncia cada segundo. */}
      {wait > 0 ? (
        <Text style={[textStyles.small, { color: colors.textSecondary }]}>Você pode pedir outro código em {wait} s.</Text>
      ) : null}
      <AuthLinks>
        <AuthLink href="/login" label="Voltar" />
      </AuthLinks>
    </AuthScreen>
  );
}

function VerificationNotice({ notice }: { notice: Notice | null | undefined }) {
  switch (notice) {
    case 'invalid':
      return <AlertBanner tone="error" title="Código incorreto" message="Confira o código no e-mail e tente de novo." />;
    case 'expired':
      return <AlertBanner tone="warning" title="Código expirado" message="Este código venceu. Toque em Reenviar código." />;
    case 'resent':
      return <AlertBanner tone="success" title="Código reenviado" message={`Enviamos um código novo para ${maskedEmail}.`} />;
    default:
      return null;
  }
}
