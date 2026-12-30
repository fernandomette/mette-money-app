/**
 * Vitrine dos componentes base (card #10) e dos estados de tela (card #13), em /components.
 * Serve para revisar visual e acessibilidade, e os testes E2E a usam.
 * Rota escondida: nenhum menu aponta para cá, só abre pelo endereço.
 * Contas e valores de exemplo vêm de `@/fixtures` (dados fictícios).
 */
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { z } from 'zod';

import {
  AlertBanner,
  Button,
  ConfirmDialog,
  FormErrorSummary,
  CurrencyField,
  ListItem,
  Panel,
  ScreenStateGate,
  SectionHeader,
  Select,
  StatusBadge,
  TextField,
  type ScreenStatus,
  useZodForm,
} from '@/components/ui';
import {
  currencies,
  currencyCodes,
  formatMoney,
  parseMoney,
  parseMoneyErrorMessages,
  sum,
  toMinorUnitsString,
  type CurrencyCode,
  type Money,
} from '@/domain/money';
import { statusBadge } from '@/features/monthly/status';
import { accounts, activeWorkspace, expenseGroups, previousPending } from '@/fixtures';
import { useDocumentTitle } from '@/hooks/use-document-title';
import { maxContentWidth, spacing, textStyles } from '@/theme';
import { useThemeColors } from '@/theme/use-theme-colors';

const kinds = [
  { value: 'family', label: 'Familiar' },
  { value: 'business', label: 'Empresarial / MEI' },
] as const;

// Exemplos com os mesmos dados fictícios das abas, para a vitrine não divergir delas.
const availableAccounts = accounts.filter((account) => account.includeInAvailable);
const available = formatMoney(
  sum(
    availableAccounts.map((account) => account.balance),
    'BRL',
  ),
);
const accountCount = `${availableAccounts.length} contas`;

type Kind = (typeof kinds)[number]['value'];

// Estados de tela para a vitrine. "Pronto" mostra os dados fictícios do ambiente atual.
const screenStates = [
  { value: 'ready', label: 'Pronto (com dados)' },
  { value: 'loading', label: 'Carregando' },
  { value: 'empty', label: 'Vazio' },
  { value: 'error', label: 'Erro' },
  { value: 'offline', label: 'Sem conexão' },
  { value: 'conflict', label: 'Conflito de versão' },
  { value: 'forbidden', label: 'Sem acesso' },
  { value: 'success', label: 'Sucesso' },
] as const;

type ScreenStateChoice = (typeof screenStates)[number]['value'];

// Ambientes fictícios para mostrar a regra: dados de outro ambiente nunca aparecem.
const workspaces = [
  { value: 'family', label: 'Financeiro familiar' },
  { value: 'other', label: 'Outro ambiente' },
] as const;

type WorkspaceChoice = (typeof workspaces)[number]['value'];

function showcaseStatus(choice: ScreenStateChoice, onAction: (label: string) => void): ScreenStatus {
  const retry = { label: 'Tentar de novo', onPress: () => onAction('Tentar de novo') };
  switch (choice) {
    case 'ready':
    case 'loading':
    case 'success':
      return { kind: choice };
    case 'empty':
      return {
        kind: 'empty',
        title: 'Nenhuma despesa em dezembro',
        action: { label: 'Adicionar despesa', onPress: () => onAction('Adicionar despesa') },
      };
    case 'error':
    case 'offline':
      return { kind: choice, action: retry };
    case 'conflict':
      return { kind: 'conflict', action: { label: 'Recarregar', onPress: () => onAction('Recarregar') } };
    case 'forbidden':
      return {
        kind: 'forbidden',
        secondaryAction: { label: 'Trocar ambiente', onPress: () => onAction('Trocar ambiente') },
      };
  }
}
// Exemplo de schema de formulário. O valor passa pelo caminho oficial do dinheiro (card #11):
// `parseMoney` lê o texto no padrão brasileiro e devolve `Money` em centavos exatos (`bigint`).
const expenseSchema = z.object({
  description: z.string().trim().min(1, 'Informe a descrição.'),
  amount: z.string().transform((text, ctx) => {
    const parsed = parseMoney(text, 'BRL');
    if (parsed.ok) return parsed.value;
    ctx.addIssue({ code: 'custom', message: parseMoneyErrorMessages[parsed.error] });
    return z.NEVER;
  }),
});
const currencyOptions = currencyCodes.map((code) => ({
  value: code,
  label: `${currencies[code].name} (${currencies[code].symbol})`,
}));

export default function ComponentsShowcase() {
  const colors = useThemeColors();
  const [email, setEmail] = useState('');
  const [kind, setKind] = useState<Kind | null>(null);
  const [lastAction, setLastAction] = useState('nenhuma');
  const [stateChoice, setStateChoice] = useState<ScreenStateChoice | null>('ready');
  const [workspace, setWorkspace] = useState<WorkspaceChoice | null>('family');
  const expense = useZodForm(expenseSchema, { description: '', amount: '' });
  const [saved, setSaved] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(true);
  const [currency, setCurrency] = useState<CurrencyCode>('BRL');
  const [amount, setAmount] = useState<Money | null>(null);
  const insets = useSafeAreaInsets();
  useDocumentTitle('Componentes base');

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.page,
        {
          paddingTop: insets.top + spacing.lg,
          paddingBottom: insets.bottom + spacing.xl,
        },
      ]}>
      <View role="main" style={styles.column}>
        <Text role="heading" aria-level={1} style={[styles.title, { color: colors.text }]}>
          Componentes base
        </Text>
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Vitrine para revisão. Use Tab, Shift+Tab, Enter e espaço para testar pelo teclado.
        </Text>

        <SectionHeader title="Botões" />
        <View style={styles.row}>
          <Button label="Salvar lançamento" onPress={() => setLastAction('Salvar lançamento')} />
          <Button
            label="Cancelar"
            variant="secondary"
            onPress={() => setLastAction('Cancelar')}
          />
          <Button
            label="Excluir conta"
            variant="danger"
            accessibilityHint="Apaga a conta e o histórico dela"
            onPress={() => setLastAction('Excluir conta')}
          />
        </View>
        <View style={styles.row}>
          <Button label="Desabilitado" onPress={() => {}} disabled />
          <Button label="Entrando" onPress={() => {}} loading />
        </View>
        <Text aria-live="polite" style={[styles.body, { color: colors.textSecondary }]}>
          Última ação: {lastAction}
        </Text>

        <SectionHeader title="Campos" />
        <View style={styles.stack}>
          <TextField
            label="E-mail"
            value={email}
            onChangeText={setEmail}
            placeholder="usuario@exemplo.com"
            hint="Use o e-mail do convite."
            keyboardType="email-address"
            autoComplete="email"
          />
          <TextField label="Senha" value="" secureTextEntry error="Informe a senha." />
          <Select label="Tipo de ambiente" options={kinds} value={kind} onChange={setKind} />
        </View>

        <SectionHeader title="Dinheiro" />
        <View style={styles.stack}>
          <Select
            label="Moeda"
            options={currencyOptions}
            value={currency}
            onChange={(next) => {
              // Trocar a moeda limpa o valor: 100 reais não viram 100 dólares.
              setCurrency(next);
              setAmount(null);
            }}
          />
          <CurrencyField
            label="Valor"
            currency={currency}
            value={amount}
            onChange={setAmount}
            allowNegative
            hint="Digite só números; os dois últimos são os centavos. Use - para negativo."
          />
          <Text style={[styles.body, { color: colors.textSecondary }]}>
            Guardado como: {amount === null ? 'vazio' : `${amount.amount.toString()} centavos (${amount.currency})`}
          </Text>
        </View>

        <SectionHeader title="Painéis e listas" />
        <View style={styles.stack}>
          <Panel title="Saldo disponível" value={available} detail={`${accountCount} · investimentos ocultos`} />
          {expenseGroups.map((group) => (
            <Panel key={group.id} title={group.title}>
              {[...group.expenses, ...previousPending].map((expense) => (
                <ListItem
                  key={expense.id}
                  title={expense.name}
                  detail={expense.detail}
                  value={formatMoney(expense.amount)}
                  status={statusBadge(expense.status)}
                  // A linha paga não abre nada: mostra o item de lista sem ação.
                  onPress={expense.status === 'paid' ? undefined : () => setLastAction(`Abrir ${expense.name}`)}
                />
              ))}
            </Panel>
          ))}
        </View>

        <SectionHeader title="Status" />
        <View style={styles.row}>
          <StatusBadge tone="success" label="Pago" />
          <StatusBadge tone="warning" label="Pendente" />
          <StatusBadge tone="error" label="Atrasado" />
          <StatusBadge tone="neutral" label="Rascunho" />
        </View>

        <SectionHeader title="Alertas" />
        <View style={styles.stack}>
          {infoOpen ? (
            <AlertBanner
              tone="info"
              title="Conciliação pendente"
              message="3 lançamentos do cartão aguardam revisão."
              onDismiss={() => setInfoOpen(false)}
            />
          ) : null}
          <AlertBanner tone="success" title="Fatura paga" message="Cartão Azul, dezembro." />
          <AlertBanner tone="warning" title="Conta vence amanhã" message="Energia, R$ 180,00." />
          <AlertBanner tone="error" title="Não foi possível salvar" message="Tente de novo em instantes." />
        </View>

        <SectionHeader title="Formulário com validação" />
        <View style={styles.stack}>
          <TextField
            label="Descrição"
            value={expense.values.description}
            error={expense.errors.description}
            onChangeText={(text) => expense.setValue('description', text)}
          />
          <TextField
            label="Valor (R$)"
            value={expense.values.amount}
            error={expense.errors.amount}
            hint="Exemplo: 1.234,56"
            keyboardType="decimal-pad"
            onChangeText={(text) => expense.setValue('amount', text)}
          />
          <FormErrorSummary
            messages={expense.errorList.map((error) => error.message)}
            submitCount={expense.submitCount}
          />
          {saved ? <AlertBanner tone="success" title="Lançamento salvo" message={saved} /> : null}
          <View style={styles.row}>
            <Button
              label="Salvar despesa"
              onPress={expense.handleSubmit((data) => {
                setSaved(`${data.description}: ${formatMoney(data.amount)} (${toMinorUnitsString(data.amount)} centavos).`);
                expense.reset();
              })}
            />
          </View>
        </View>

        <SectionHeader title="Confirmação" />
        <View style={styles.row}>
          <Button label="Excluir lançamento" variant="danger" onPress={() => setConfirmOpen(true)} />
        </View>
        <ConfirmDialog
          visible={confirmOpen}
          title="Excluir o lançamento Energia?"
          message="O lançamento sai de dezembro. Isso não pode ser desfeito."
          confirmLabel="Excluir"
          onConfirm={() => {
            setConfirmOpen(false);
            setLastAction('Excluir lançamento (confirmado)');
          }}
          onCancel={() => {
            setConfirmOpen(false);
            setLastAction('Excluir lançamento (cancelado)');
          }}
        />

        <SectionHeader title="Estados de tela" />
        <Text style={[styles.body, { color: colors.textSecondary }]}>
          Os dados fictícios abaixo são do ambiente &quot;Financeiro familiar&quot;. Troque o
          ambiente: a tela mostra &quot;Carregando&quot; em vez dos dados do ambiente anterior.
        </Text>
        <View testID="screen-states-section" style={styles.stack}>
          <Select
            label="Estado da tela"
            options={screenStates}
            value={stateChoice}
            onChange={setStateChoice}
          />
          <Select label="Ambiente" options={workspaces} value={workspace} onChange={setWorkspace} />
          <ScreenStateGate
            status={showcaseStatus(stateChoice ?? 'ready', setLastAction)}
            workspaceId={workspace}
            dataWorkspaceId="family">
            <Panel title="Saldo do ambiente" value={available} detail={`${activeWorkspace.name} · ${accountCount}`} />
          </ScreenStateGate>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  page: { paddingHorizontal: spacing.lg, alignItems: 'center' },
  column: { width: '100%', maxWidth: maxContentWidth, gap: spacing.sm },
  title: textStyles.title1,
  body: textStyles.body,
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  stack: { gap: spacing.md },
});
