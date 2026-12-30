// Estados de tela (card #13) na vitrine, em celular e desktop: cada estado aparece com o
// papel certo para o leitor de tela, e dados de outro ambiente nunca ficam na tela.
// As buscas ficam dentro da seção "Estados de tela", porque a vitrine tem outros alertas
// (card #12) com os mesmos papéis `alert` e `status`.
import { expect, test, type Locator, type Page } from '@playwright/test';

function statesSection(page: Page) {
  return page.getByTestId('screen-states-section');
}

async function choose(section: Locator, field: string, option: string) {
  await section.getByRole('button', { name: new RegExp(`^${field}: `) }).click();
  await section.getByRole('radio', { name: option, exact: true }).click();
  await expect(section.getByRole('button', { name: `${field}: ${option}` })).toBeVisible();
}

test('mostra cada estado com título e papel certo', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  await page.goto('/components');
  const section = statesSection(page);

  const cases = [
    { option: 'Carregando', role: 'status', title: 'Carregando' },
    { option: 'Vazio', role: 'status', title: 'Nenhuma despesa em dezembro' },
    { option: 'Erro', role: 'alert', title: 'Não foi possível carregar' },
    { option: 'Sem conexão', role: 'alert', title: 'Sem conexão' },
    { option: 'Conflito de versão', role: 'alert', title: 'Registro alterado por outra pessoa' },
    { option: 'Sem acesso', role: 'alert', title: 'Sem acesso' },
    { option: 'Sucesso', role: 'status', title: 'Tudo certo' },
  ] as const;

  for (const testCase of cases) {
    await choose(section, 'Estado da tela', testCase.option);
    await expect(section.getByRole(testCase.role)).toContainText(testCase.title);
    await expect(section.getByRole('group', { name: 'Saldo do ambiente' })).toHaveCount(0);
  }
  expect(errors).toEqual([]);
});

test('ao trocar de ambiente, os dados do anterior saem da tela', async ({ page }) => {
  await page.goto('/components');
  const section = statesSection(page);

  const balance = section.getByRole('group', { name: 'Saldo do ambiente' });
  await expect(balance).toContainText('R$ 8.450,00');

  await choose(section, 'Ambiente', 'Outro ambiente');
  await expect(balance).toHaveCount(0);
  await expect(section.getByRole('status')).toContainText('Carregando');

  await choose(section, 'Ambiente', 'Financeiro familiar');
  await expect(balance).toContainText('R$ 8.450,00');
});

test('ação do estado funciona pelo teclado', async ({ page }) => {
  await page.goto('/components');
  const section = statesSection(page);
  await choose(section, 'Estado da tela', 'Sem conexão');

  const retry = section.getByRole('button', { name: 'Tentar de novo' });
  await retry.focus();
  await expect(retry).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Última ação: Tentar de novo')).toBeAttached();
});
