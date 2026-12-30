// E2E da tela de Configurações (card #17): cada linha abre a sua seção (placeholder identificado),
// teclado e leitor de tela funcionam e "Sair" pede confirmação. Roda em celular e desktop.
// Só dados fictícios: o ambiente `fixture-family` vem de `src/fixtures`.
import { expect, test, type Page } from '@playwright/test';

const WORKSPACE = 'fixture-family';
const LIST = `/w/${WORKSPACE}/settings`;

const sections = [
  { name: 'Ambiente e membros', url: `/w/${WORKSPACE}/settings/members`, stage: 'Etapa 02' },
  { name: 'Categorias e recorrências', url: `/w/${WORKSPACE}/settings/categories`, stage: 'Etapas 03 e 04' },
  { name: 'Dispositivos e segurança', url: `/settings/security?workspace=${WORKSPACE}`, stage: 'Etapa 02' },
  { name: 'Alertas e e-mail', url: `/w/${WORKSPACE}/settings/alerts`, stage: 'Etapa 07' },
  { name: 'Backup e recuperação', url: `/w/${WORKSPACE}/backups`, stage: 'Etapa 08' },
  { name: 'Relatórios e histórico', url: `/w/${WORKSPACE}/reports`, stage: 'Etapa 07' },
] as const;

/** A linha da lista, achada como o leitor de tela acha: botão cujo nome começa pelo título. */
const row = (page: Page, name: string) =>
  page.getByRole('button', { name: new RegExp(`^${name},`) });

const title = (page: Page, name: string) => page.getByRole('heading', { level: 1, name });

/** Caminho + busca da URL atual (ex.: "/settings/security?workspace=fixture-family"). */
const path = (page: Page) => {
  const url = new URL(page.url());
  return url.pathname + url.search;
};

/** Aperta Tab até o foco chegar no botão cujo nome começa por `name` (no máximo 40 vezes). */
async function tabTo(page: Page, name: string) {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
    if (focused.startsWith(`${name},`)) return;
  }
  throw new Error(`O foco não chegou em "${name}" pelo Tab`);
}

test('mostra a lista com as oito linhas, sem erros no console', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });

  await page.goto(LIST);

  await expect(title(page, 'Configurações')).toBeVisible();
  for (const name of [...sections.map((s) => s.name), 'Trocar ambiente', 'Sair']) {
    await expect(row(page, name)).toBeVisible();
  }
  expect(errors).toEqual([]);
});

for (const section of sections) {
  test(`"${section.name}" abre o placeholder identificado e volta para a lista`, async ({ page }) => {
    await page.goto(LIST);

    await row(page, section.name).click();

    await expect.poll(() => path(page)).toBe(section.url);
    await expect(title(page, section.name)).toBeVisible();
    const notice = page.getByRole('status').filter({ hasText: 'Em construção' });
    await expect(notice).toContainText(section.stage);

    await page.getByRole('button', { name: 'Voltar para Configurações' }).click();
    await expect(title(page, 'Configurações')).toBeVisible();
    await expect.poll(() => path(page)).toBe(LIST);
  });

  test(`"${section.name}" abre pelo endereço direto (sem redirecionar para o início)`, async ({ page }) => {
    await page.goto(section.url);

    await expect(title(page, section.name)).toBeVisible();
    await expect.poll(() => path(page)).toBe(section.url);

    // Sem tela anterior, "Voltar" leva para a lista do ambiente mesmo assim.
    await page.getByRole('button', { name: 'Voltar para Configurações' }).click();
    await expect(title(page, 'Configurações')).toBeVisible();
    await expect.poll(() => path(page)).toBe(LIST);
  });
}

// Roda também no celular: há quem use teclado físico/Bluetooth no telefone.
test('abre seções pelo teclado: Enter e Espaço', async ({ page }) => {
  await page.goto(LIST);
  await expect(title(page, 'Configurações')).toBeVisible();

  await tabTo(page, 'Backup e recuperação');
  await page.keyboard.press('Enter');
  await expect(title(page, 'Backup e recuperação')).toBeVisible();

  await page.goto(LIST);
  await expect(title(page, 'Configurações')).toBeVisible();
  await tabTo(page, 'Alertas e e-mail');
  await page.keyboard.press('Space');
  await expect(title(page, 'Alertas e e-mail')).toBeVisible();
});

test('"Trocar ambiente" leva para a escolha de ambiente', async ({ page }) => {
  await page.goto(LIST);

  await row(page, 'Trocar ambiente').click();

  await expect.poll(() => path(page)).toBe('/workspaces?switch=1');
  await expect(title(page, 'Escolher ambiente')).toBeVisible();
});

test('"Sair": Escape cancela e devolve o foco para a linha', async ({ page }) => {
  await page.goto(LIST);
  await expect(title(page, 'Configurações')).toBeVisible();

  await tabTo(page, 'Sair');
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: 'Sair do Mette Money?' });
  await expect(dialog).toBeVisible();
  // Foco inicial no botão seguro: um Enter distraído não tira a pessoa do app.
  await expect(page.getByRole('button', { name: 'Continuar aqui' })).toBeFocused();

  await page.keyboard.press('Escape');

  await expect(dialog).toBeHidden();
  await expect(row(page, 'Sair')).toBeFocused();
  await expect.poll(() => path(page)).toBe(LIST);
});

test('"Sair" confirmado leva para a tela de entrada', async ({ page }) => {
  await page.goto(LIST);

  await row(page, 'Sair').click();
  const dialog = page.getByRole('dialog', { name: 'Sair do Mette Money?' });
  await dialog.getByRole('button', { name: 'Sair', exact: true }).click();

  await expect(dialog).toBeHidden();
  await expect.poll(() => path(page)).toBe('/login');
  await expect(title(page, 'Entrar')).toBeVisible();
});

test('o link do cabeçalho abre Configurações e o foco vai para o título', async ({ page }) => {
  await page.goto(`/w/${WORKSPACE}/home`);
  await expect(title(page, 'Início')).toBeVisible();

  const link = page.getByRole('banner').getByRole('link', { name: 'Configurações' });
  await link.focus();
  await page.keyboard.press('Enter');

  await expect.poll(() => path(page)).toBe(LIST);
  await expect(title(page, 'Configurações')).toBeFocused();
  await expect(link).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveTitle('Configurações · Mette Money');

  // Abrir uma seção também leva o foco ao título dela.
  await row(page, 'Relatórios e histórico').click();
  await expect(title(page, 'Relatórios e histórico')).toBeFocused();
  await expect(page).toHaveTitle('Relatórios e histórico · Mette Money');

  // De dentro da seção, o link volta para a lista.
  await link.click();
  await expect(title(page, 'Configurações')).toBeFocused();
  await expect.poll(() => path(page)).toBe(LIST);

  // E o menu continua levando às abas; voltar às Configurações mostra a lista, não a última seção.
  await row(page, 'Alertas e e-mail').click();
  await page.getByRole('navigation').getByRole('link', { name: 'Contas' }).click();
  await expect(title(page, 'Contas')).toBeVisible();
  await link.click();
  await expect(title(page, 'Configurações')).toBeVisible();
});

test('o Voltar do navegador sai da seção para a lista', async ({ page }) => {
  await page.goto(LIST);
  for (const name of ['Backup e recuperação', 'Dispositivos e segurança']) {
    await row(page, name).click();
    await expect(title(page, name)).toBeVisible();

    await page.goBack();

    await expect(title(page, 'Configurações')).toBeVisible();
    await expect.poll(() => path(page)).toBe(LIST);
  }
});

test('segurança aberta sem ambiente oferece a escolha de ambiente', async ({ page }) => {
  await page.goto('/settings/security');

  await page.getByRole('button', { name: 'Escolher ambiente' }).click();

  await expect(title(page, 'Escolher ambiente')).toBeVisible();
});

test.describe('320px', () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test('cabeçalho, lista e seção cabem sem rolagem lateral', async ({ page }) => {
    for (const url of [LIST, ...sections.map((s) => s.url)]) {
      await page.goto(url);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const width = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(width).toBeLessThanOrEqual(320);
    }
    await page.goto(LIST);
    const box = await page.getByRole('banner').getByRole('link', { name: 'Configurações' }).boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect((box?.x ?? 999) + (box?.width ?? 0)).toBeLessThanOrEqual(320);
  });
});
