// Estados de tela (card #13) nas cinco abas do ambiente, em celular e desktop.
// `?state=` só existe na Etapa 01, para abrir cada estado direto (dados fictícios).
import { expect, test, type Page } from '@playwright/test';

const WORKSPACE = '/w/fixture-family';

const screens = [
  { route: 'home', title: 'Início', empty: 'Nada para resumir ainda' },
  { route: 'monthly', title: 'Mensal', empty: 'Nenhuma despesa ou receita no mês' },
  { route: 'new', title: 'Lançar', empty: 'Cadastre uma conta antes de lançar' },
  { route: 'cards', title: 'Cartões', empty: 'Nenhum cartão cadastrado' },
  { route: 'accounts', title: 'Contas', empty: 'Nenhuma conta cadastrada' },
] as const;

const content = (page: Page) => page.getByRole('main');
const title = (page: Page) => page.getByRole('heading', { level: 1 });

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

for (const screen of screens) {
  test(`${screen.title}: cada estado aparece no lugar dos dados, com o título e o menu`, async ({ page }) => {
    const errors = collectErrors(page);
    const cases = [
      { state: 'loading', role: 'status', text: 'Carregando' },
      { state: 'empty', role: 'status', text: screen.empty },
      { state: 'error', role: 'alert', text: 'Não foi possível carregar' },
      { state: 'offline', role: 'alert', text: 'Sem conexão' },
      { state: 'conflict', role: 'alert', text: 'Registro alterado por outra pessoa' },
      { state: 'forbidden', role: 'alert', text: 'Sem acesso' },
    ] as const;

    for (const testCase of cases) {
      await page.goto(`${WORKSPACE}/${screen.route}?state=${testCase.state}`);
      await expect(content(page).getByRole(testCase.role)).toContainText(testCase.text);
      await expect(title(page)).toHaveText(screen.title);
      await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
      await expect(content(page)).not.toContainText('R$');
    }
    expect(errors).toEqual([]);
  });
}

test('"Tentar de novo" pelo teclado mostra os dados e leva o foco ao título', async ({ page }) => {
  await page.goto(`${WORKSPACE}/accounts?state=error`);
  await page.getByRole('button', { name: 'Tentar de novo' }).focus();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('group', { name: 'Disponível' })).toContainText('R$ 8.450,00');
  await expect(page).toHaveURL(new RegExp(`${WORKSPACE}/accounts$`));
  await expect(title(page)).toBeFocused();
});

test('"Sem acesso" leva à escolha de ambiente', async ({ page }) => {
  await page.goto(`${WORKSPACE}/cards?state=forbidden`);
  await page.getByRole('button', { name: 'Escolher outro ambiente' }).click();
  await expect(page).toHaveURL(/\/workspaces\?switch=1$/);
});

test('tela vazia oferece o próximo passo', async ({ page }) => {
  await page.goto(`${WORKSPACE}/monthly?state=empty`);
  await content(page).getByRole('button', { name: 'Adicionar despesa ou receita' }).click();
  await expect(title(page)).toHaveText('Lançar');
  await expect(page.getByRole('button', { name: 'Salvar lançamento' })).toBeVisible();
});

test('trocar de aba sai do estado simulado, e valor desconhecido é ignorado', async ({ page }) => {
  await page.goto(`${WORKSPACE}/home?state=error`);
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Contas' }).click();
  await expect(page.getByRole('group', { name: 'Disponível' })).toContainText('R$ 8.450,00');

  await page.goto(`${WORKSPACE}/accounts?state=qualquer`);
  await expect(page.getByRole('group', { name: 'Disponível' })).toContainText('R$ 8.450,00');
});
