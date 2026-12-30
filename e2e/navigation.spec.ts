// Navegação principal (card #16): abas Início, Mensal, Lançar, Cartões e Contas, cabeçalho com
// ambiente e período, menu inferior no celular e lateral no tablet/desktop.
// Roda nos dois projetos (desktop e celular) e, no fim, em 320, 768 e 1024px de largura.
// Só dados fictícios (ambiente `fixture-family`).
import { expect, test, type Page } from '@playwright/test';

const WORKSPACE = '/w/fixture-family';

const tabs = [
  { name: 'Início', route: 'home' },
  { name: 'Mensal', route: 'monthly' },
  { name: 'Lançar', route: 'new' },
  { name: 'Cartões', route: 'cards' },
  { name: 'Contas', route: 'accounts' },
] as const;

function menu(page: Page) {
  return page.getByRole('navigation', { name: 'Navegação principal' });
}

function screenTitle(page: Page) {
  return page.getByRole('heading', { level: 1 });
}

/** Junta erros do console e exceções da página, para o teste falhar se houver algum. */
function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

test('abre o Início com cabeçalho de ambiente e período, sem erros no console', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto(`${WORKSPACE}/home`);

  await expect(screenTitle(page)).toHaveText('Início');
  const header = page.getByRole('banner');
  await expect(header).toContainText('Financeiro familiar');
  await expect(header).toContainText('Período: Dezembro 2026');
  await expect(header).toContainText('Dados fictícios');
  await expect(page.getByRole('group', { name: 'Saldo disponível' })).toContainText('R$ 8.450,00');
  await expect(page).toHaveTitle('Início · Mette Money');
  expect(errors).toEqual([]);
});

test('/w/:id sozinho abre a aba Início', async ({ page }) => {
  await page.goto(WORKSPACE);

  await expect(page).toHaveURL(new RegExp(`${WORKSPACE}/home$`));
  await expect(screenTitle(page)).toHaveText('Início');
});

test('navega por todas as abas clicando no menu; a ativa tem aria-current', async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto(`${WORKSPACE}/home`);

  for (const tab of tabs) {
    const link = menu(page).getByRole('link', { name: tab.name, exact: true });
    await link.click();

    await expect(page).toHaveURL(new RegExp(`${WORKSPACE}/${tab.route}$`));
    await expect(screenTitle(page)).toHaveText(tab.name);
    await expect(link).toHaveAttribute('aria-current', 'page');
    // Só uma aba ativa por vez.
    await expect(menu(page).locator('[aria-current="page"]')).toHaveCount(1);
  }
  expect(errors).toEqual([]);
});

// Roda também no celular: há quem use teclado físico/Bluetooth no telefone.
test('navega pelo teclado: Tab até Cartões, Enter abre e o foco vai para o título', async ({ page }) => {
  await page.goto(`${WORKSPACE}/home`);
  await expect(screenTitle(page)).toHaveText('Início');

  const focusedText = () => page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
  for (let i = 0; i < 15; i++) {
    await page.keyboard.press('Tab');
    if ((await focusedText()) === 'Cartões') break;
  }
  expect(await focusedText()).toBe('Cartões');
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(new RegExp(`${WORKSPACE}/cards$`));
  await expect(screenTitle(page)).toHaveText('Cartões');
  await expect(screenTitle(page)).toBeFocused();
});

test('"Pular para o conteúdo" é o primeiro Tab e leva ao título da tela', async ({ page }) => {
  await page.goto(`${WORKSPACE}/monthly`);
  await expect(screenTitle(page)).toHaveText('Mensal');

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: 'Pular para o conteúdo' });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');

  await expect(screenTitle(page)).toBeFocused();
});

test('botões do Início e do Mensal levam às abas Contas e Lançar', async ({ page }) => {
  await page.goto(`${WORKSPACE}/home`);
  await page.getByRole('button', { name: 'Conferir saldos' }).click();
  await expect(page).toHaveURL(new RegExp(`${WORKSPACE}/accounts$`));
  await expect(screenTitle(page)).toBeFocused();

  await page.goto(`${WORKSPACE}/monthly`);
  await page.getByRole('button', { name: 'Adicionar despesa ou receita' }).click();
  await expect(page).toHaveURL(new RegExp(`${WORKSPACE}/new$`));
});

test('Mensal mostra status com texto, não só cor', async ({ page }) => {
  await page.goto(`${WORKSPACE}/monthly`);

  await expect(page.getByText('Pendente', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('Vencido', { exact: true })).toBeVisible();
  await expect(page.getByText('Recebido', { exact: true })).toBeVisible();
});

test('Cartões: o grupo de faturamento abre e fecha a lista de cartões', async ({ page }) => {
  await page.goto(`${WORKSPACE}/cards`);
  const groupY = page.getByRole('button', { name: /cartão de Banco Y · Titular A$/ });

  await expect(groupY).toHaveAttribute('aria-expanded', 'false');
  await groupY.click();
  await expect(groupY).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('group', { name: 'Banco Y · Titular A' })).toContainText('R$ 530,00');
});

test('Contas: investimentos ficam ocultos até o usuário pedir', async ({ page }) => {
  await page.goto(`${WORKSPACE}/accounts`);
  const investments = page.getByRole('group', { name: 'Investimentos' });

  await expect(investments).toContainText('••••••');
  await expect(investments).not.toContainText('R$');
  await page.getByRole('button', { name: 'Mostrar investimentos' }).click();
  await expect(investments).toContainText('R$ 12.000,00');
  await page.getByRole('button', { name: 'Ocultar investimentos' }).click();
  await expect(investments).not.toContainText('R$');
});

test('Lançar valida os campos e avisa que nada foi gravado', async ({ page }) => {
  await page.goto(`${WORKSPACE}/new`);

  await page.getByRole('button', { name: 'Salvar lançamento' }).click();
  await expect(page.getByRole('alert')).toContainText('Escolha o tipo do lançamento.');

  await page.getByRole('button', { name: /^Tipo: / }).click();
  await page.getByRole('radio', { name: 'Despesa', exact: true }).click();
  await page.getByLabel('Valor (R$)').fill('50,00');
  await page.getByRole('button', { name: /^Categoria: / }).click();
  await page.getByRole('radio', { name: 'Comida e Limpeza', exact: true }).click();
  await page.getByRole('button', { name: /^Conta: / }).click();
  await page.getByRole('radio', { name: 'Banco A', exact: true }).click();
  await page.getByRole('button', { name: 'Salvar lançamento' }).click();

  const notice = page.getByRole('status').filter({ hasText: 'Lançamento fictício conferido' });
  await expect(notice).toContainText('Despesa de R$ 50,00 em Comida e Limpeza');
  await expect(notice).toContainText('Nada foi gravado');
});

test('ambiente inexistente mostra "sem acesso" e nenhum dado financeiro', async ({ page }) => {
  await page.goto('/w/missing-workspace/home');

  await expect(page.getByRole('alert')).toContainText('Ambiente não encontrado');
  await expect(menu(page)).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('R$');
});

// Larguras da spec (seção 10): celular 320–767 (menu inferior), tablet 768–1023 e
// desktop >= 1024 (menu lateral). Em todas: sem rolagem lateral e com as cinco abas.
const widths = [
  { width: 320, expectedMenu: 'bottom' },
  { width: 768, expectedMenu: 'side' },
  { width: 1024, expectedMenu: 'side' },
] as const;

for (const { width, expectedMenu } of widths) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test(`menu ${expectedMenu === 'bottom' ? 'inferior' : 'lateral'}, cinco abas e sem rolagem lateral`, async ({ page }) => {
      for (const tab of tabs) {
        await page.goto(`${WORKSPACE}/${tab.route}`);
        await expect(screenTitle(page)).toHaveText(tab.name);

        const box = await menu(page).boundingBox();
        expect(box).not.toBeNull();
        if (!box) return;
        if (expectedMenu === 'bottom') {
          // Encostado no rodapé e na largura toda da tela.
          expect(Math.round(box.y + box.height)).toBe(800);
          expect(Math.round(box.width)).toBe(width);
        } else {
          // Encostado à esquerda, na altura toda, e estreito.
          expect(Math.round(box.x)).toBe(0);
          expect(Math.round(box.height)).toBe(800);
          expect(box.width).toBeLessThanOrEqual(240);
        }
        await expect(menu(page).getByRole('link')).toHaveCount(tabs.length);

        const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth);
        expect(contentWidth).toBeLessThanOrEqual(width);
      }
    });
  });
}
