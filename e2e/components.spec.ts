// Vitrine dos componentes base (card #10) no navegador de verdade, em celular e desktop:
// abre sem erros, mostra cada componente e funciona pelo teclado.
import { expect, test } from '@playwright/test';

test('vitrine abre sem erros e mostra os componentes', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto('/components');

  await expect(page.getByRole('heading', { name: 'Componentes base', level: 1 })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Salvar lançamento' })).toBeVisible();
  await expect(page.getByRole('textbox', { name: 'E-mail' })).toBeVisible();
  await expect(page.getByRole('group', { name: 'Saldo disponível' })).toContainText('R$ 8.450,00');
  await expect(page.getByText('Atrasado').first()).toBeVisible();
  // Rota escondida, fora de qualquer menu.
  await expect(page.getByRole('navigation')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('botões e alvos de toque têm no mínimo 44px', async ({ page }) => {
  await page.goto('/components');
  await expect(page.getByRole('button', { name: 'Salvar lançamento' })).toBeVisible();

  const main = page.getByRole('button', { name: /Salvar lançamento|Cancelar|Excluir conta|Energia|Tipo de ambiente/ });
  for (const button of await main.all()) {
    const box = await button.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});

// Roda também no celular: há quem use teclado físico/Bluetooth no telefone.
test('funciona só com o teclado', async ({ page }) => {
  await page.goto('/components');

  const save = page.getByRole('button', { name: 'Salvar lançamento' });
  await save.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByText('Última ação: Salvar lançamento')).toBeVisible();

  // Contorno de foco visível no botão focado.
  const outline = await save.evaluate((el) => getComputedStyle(el).outlineWidth);
  expect(outline).toBe('2px');

  // Select: abre com Enter, Tab até a opção, marca com espaço.
  const select = page.getByRole('button', { name: 'Tipo de ambiente: Selecionar' });
  await select.focus();
  await page.keyboard.press('Enter');
  await expect(select).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press(' ');
  const chosen = page.getByRole('button', { name: 'Tipo de ambiente: Empresarial / MEI' });
  await expect(chosen).toBeVisible();
  await expect(chosen).toBeFocused();

  // Esc fecha a lista sem escolher e devolve o foco ao botão.
  await page.keyboard.press('Enter');
  await expect(chosen).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(chosen).toHaveAttribute('aria-expanded', 'false');
  await expect(chosen).toBeFocused();
});
