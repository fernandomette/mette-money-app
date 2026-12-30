/**
 * /workspaces/new — "Novo ambiente" (spec seções 10.1 e 11): nome, tipo, moeda e fuso.
 * Exige autorização de criação; sem ela, mostra "sem acesso". DADOS FICTÍCIOS na Etapa 01:
 * o ambiente não é gravado em lugar nenhum; ao criar, o app só segue para o início.
 */
import { router } from 'expo-router';

import { Button, FormErrorSummary, ScreenState, Select, TextField, useZodForm } from '@/components/ui';
import { currencies, currencyCodes } from '@/domain/money';
import { useWorkspaceScenario } from '@/features/workspaces/scenario';
import { FullScreen } from '@/features/workspaces/full-screen';
import { timezoneOptions, workspaceHomeHref, workspaceTypeOptions } from '@/features/workspaces/texts';
import { activeWorkspace } from '@/fixtures';
import { newWorkspaceInitialValues, newWorkspaceSchema, workspaceNameLimits } from '@/schemas/new-workspace';

const currencyOptions = currencyCodes.map((code) => ({ value: code, label: `${currencies[code].name} (${code})` }));

/** Valor atual do campo como opção válida da lista, ou `null` se ainda não escolhido. */
function pick<T extends string>(options: readonly { value: T }[], value: string): T | null {
  return options.find((option) => option.value === value)?.value ?? null;
}

export default function NewWorkspaceScreen() {
  const { name, scenario } = useWorkspaceScenario();
  const form = useZodForm(newWorkspaceSchema, newWorkspaceInitialValues);
  const goBack = () => router.replace({ pathname: '/workspaces', params: { scenario: name, switch: '1' } });

  // TODO(#22): `canCreate` vem do cenário fictício da URL; a autorização real é validada no servidor.
  if (!scenario.canCreate) {
    return (
      <FullScreen title="Novo ambiente">
        <ScreenState
          kind="forbidden"
          title="Sem autorização para criar ambiente"
          message="Criar um ambiente exige uma autorização da administração. Peça um convite de criação."
          action={{ label: 'Voltar para ambientes', onPress: goBack }}
        />
      </FullScreen>
    );
  }

  return (
    <FullScreen title="Novo ambiente" subtitle="O ambiente guarda as finanças de uma casa ou grupo. Você será o proprietário.">
      <TextField
        label="Nome"
        value={form.values.name}
        error={form.errors.name}
        hint={`De ${workspaceNameLimits.min} a ${workspaceNameLimits.max} caracteres. Ex.: Financeiro familiar`}
        maxLength={workspaceNameLimits.max}
        autoCapitalize="sentences"
        onChangeText={(text) => form.setValue('name', text)}
      />
      <Select
        label="Tipo"
        options={workspaceTypeOptions}
        value={pick(workspaceTypeOptions, form.values.type)}
        error={form.errors.type}
        onChange={(value) => form.setValue('type', value)}
      />
      <Select
        label="Moeda"
        options={currencyOptions}
        value={pick(currencyOptions, form.values.currency)}
        error={form.errors.currency}
        onChange={(value) => form.setValue('currency', value)}
      />
      <Select
        label="Fuso horário"
        options={timezoneOptions}
        value={pick(timezoneOptions, form.values.timezone)}
        error={form.errors.timezone}
        onChange={(value) => form.setValue('timezone', value)}
      />
      <FormErrorSummary messages={form.errorList.map((error) => error.message)} submitCount={form.submitCount} />
      {/* Etapa 01: nada é gravado, então abre o ambiente fictício que tem dados.
          Na Etapa 02, `createWorkspace` na API e entrada no ambiente novo. */}
      <Button
        label="Criar ambiente"
        onPress={form.handleSubmit(() => router.replace(workspaceHomeHref(activeWorkspace.id)))}
      />
      <Button variant="secondary" label="Cancelar" onPress={goBack} />
    </FullScreen>
  );
}
