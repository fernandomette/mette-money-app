import { useState } from 'react';
import { View } from 'react-native';
import { z } from 'zod';

import { AlertBanner, Button, FormErrorSummary, Panel, Select, TextField, useZodForm } from '@/components/ui';
import { formatMoney, parseMoney, parseMoneyErrorMessages } from '@/domain/money';
import { useGoToTab } from '@/features/workspace-screen/use-go-to-tab';
import { WorkspaceScreen } from '@/features/workspace-screen/workspace-screen';
import { accounts, categories } from '@/fixtures';
import { spacing } from '@/theme';

const entryTypes = [
  { value: 'expense', label: 'Despesa' },
  { value: 'revenue', label: 'Receita' },
  { value: 'transfer', label: 'Transferência' },
  { value: 'card', label: 'Compra no cartão' },
] as const;

const accountOptions = accounts
  .filter((account) => account.includeInAvailable)
  .map((account) => ({ value: account.id, label: account.name }));

const required = (message: string) => z.string().min(1, message);

/** Regras do formulário. O valor passa pelo módulo de dinheiro: centavos exatos, sem float. */
const entrySchema = z.object({
  type: required('Escolha o tipo do lançamento.'),
  amount: z.string().transform((text, ctx) => {
    const parsed = parseMoney(text, 'BRL');
    if (parsed.ok && parsed.value.amount > 0n) return parsed.value;
    ctx.addIssue({
      code: 'custom',
      message: parsed.ok ? 'Informe um valor maior que zero.' : parseMoneyErrorMessages[parsed.error],
    });
    return z.NEVER;
  }),
  category: required('Escolha a categoria.'),
  account: required('Escolha a conta.'),
  date: z.string().regex(/^\d{2}\/\d{2}\/\d{4}$/, 'Use o formato dd/mm/aaaa.'),
});

const initialValues = { type: '', amount: '', category: '', account: '', date: '15/12/2026' };

/**
 * Aba Lançar (protótipo 10.2 "Novo lançamento"). Valida como o formulário real vai validar,
 * mas não grava nada: nesta etapa os dados são fictícios.
 */
export function NewEntryScreen() {
  const goToTab = useGoToTab();
  const form = useZodForm(entrySchema, initialValues);
  const [saved, setSaved] = useState<string | null>(null);

  const label = (list: readonly { value: string; label: string }[], value: string) =>
    list.find((option) => option.value === value)?.label ?? value;

  return (
    <WorkspaceScreen
      title="Lançar"
      isEmpty={accountOptions.length === 0}
      empty={{
        title: 'Cadastre uma conta antes de lançar',
        message: 'Todo lançamento sai de uma conta ou entra em uma.',
        action: { label: 'Ver contas', onPress: () => goToTab('accounts') },
      }}>
      {saved ? (
        <AlertBanner
          tone="success"
          title="Lançamento fictício conferido"
          message={`${saved}. Nada foi gravado: os dados desta etapa são fictícios.`}
          onDismiss={() => setSaved(null)}
        />
      ) : null}
      {form.errorList.length > 0 ? (
        <FormErrorSummary messages={form.errorList.map((error) => error.message)} submitCount={form.submitCount} />
      ) : null}
      <Panel>
        <View style={{ gap: spacing.md }}>
          <Select
            label="Tipo"
            options={entryTypes}
            value={form.values.type || null}
            onChange={(value) => form.setValue('type', value)}
            error={form.errors.type}
          />
          <TextField
            label="Valor (R$)"
            value={form.values.amount}
            onChangeText={(text) => form.setValue('amount', text)}
            error={form.errors.amount}
            placeholder="0,00"
            inputMode="decimal"
          />
          <Select
            label="Categoria"
            options={categories}
            value={form.values.category || null}
            onChange={(value) => form.setValue('category', value)}
            error={form.errors.category}
          />
          <Select
            label="Conta"
            options={accountOptions}
            value={form.values.account || null}
            onChange={(value) => form.setValue('account', value)}
            error={form.errors.account}
          />
          <TextField
            label="Data"
            value={form.values.date}
            onChangeText={(text) => form.setValue('date', text)}
            error={form.errors.date}
            hint="dd/mm/aaaa"
          />
        </View>
      </Panel>
      <Button
        label="Salvar lançamento"
        onPress={form.handleSubmit((data) => {
          setSaved(
            `${label(entryTypes, data.type)} de ${formatMoney(data.amount)} em ${label(categories, data.category)}`,
          );
          form.reset();
        })}
      />
    </WorkspaceScreen>
  );
}
