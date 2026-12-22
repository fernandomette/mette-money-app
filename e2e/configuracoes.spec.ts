// E2E da tela de Configurações (card #17): cada linha abre a sua seção (placeholder identificado),
// teclado e leitor de tela funcionam e "Sair" pede confirmação. Roda em celular e desktop.
// Só dados fictícios: o ambiente `ficticio-familia` vem de `src/fixtures`.
import { expect, test, type Page } from '@playwright/test';

const AMBIENTE = 'ficticio-familia';
const LISTA = `/w/${AMBIENTE}/settings`;

const secoes = [
  { nome: 'Ambiente e membros', url: `/w/${AMBIENTE}/settings/members`, etapa: 'Etapa 02' },
  { nome: 'Categorias e recorrências', url: `/w/${AMBIENTE}/settings/categories`, etapa: 'Etapas 03 e 04' },
  { nome: 'Dispositivos e segurança', url: `/settings/security?ambiente=${AMBIENTE}`, etapa: 'Etapa 02' },
  { nome: 'Alertas e e-mail', url: `/w/${AMBIENTE}/settings/alerts`, etapa: 'Etapa 07' },
  { nome: 'Backup e recuperação', url: `/w/${AMBIENTE}/backups`, etapa: 'Etapa 08' },
  { nome: 'Relatórios e histórico', url: `/w/${AMBIENTE}/reports`, etapa: 'Etapa 07' },
] as const;

/** A linha da lista, achada como o leitor de tela acha: botão cujo nome começa pelo título. */
const linha = (page: Page, nome: string) =>
  page.getByRole('button', { name: new RegExp(`^${nome},`) });

const titulo = (page: Page, nome: string) => page.getByRole('heading', { level: 1, name: nome });

/** Caminho + busca da URL atual (ex.: "/settings/security?ambiente=ficticio-familia"). */
const caminho = (page: Page) => {
  const url = new URL(page.url());
  return url.pathname + url.search;
};

/** Aperta Tab até o foco chegar no botão cujo nome começa por `nome` (no máximo 40 vezes). */
async function tabAte(page: Page, nome: string) {
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const focado = await page.evaluate(() => document.activeElement?.getAttribute('aria-label') ?? '');
    if (focado.startsWith(`${nome},`)) return;
  }
  throw new Error(`O foco não chegou em "${nome}" pelo Tab`);
}

test('mostra a lista com as oito linhas, sem erros no console', async ({ page }) => {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });

  await page.goto(LISTA);

  await expect(titulo(page, 'Configurações')).toBeVisible();
  for (const nome of [...secoes.map((s) => s.nome), 'Trocar ambiente', 'Sair']) {
    await expect(linha(page, nome)).toBeVisible();
  }
  expect(erros).toEqual([]);
});

for (const secao of secoes) {
  test(`"${secao.nome}" abre o placeholder identificado e volta para a lista`, async ({ page }) => {
    await page.goto(LISTA);

    await linha(page, secao.nome).click();

    await expect.poll(() => caminho(page)).toBe(secao.url);
    await expect(titulo(page, secao.nome)).toBeVisible();
    const aviso = page.getByRole('status').filter({ hasText: 'Em construção' });
    await expect(aviso).toContainText(secao.etapa);

    await page.getByRole('button', { name: 'Voltar para Configurações' }).click();
    await expect(titulo(page, 'Configurações')).toBeVisible();
    await expect.poll(() => caminho(page)).toBe(LISTA);
  });

  test(`"${secao.nome}" abre pelo endereço direto (sem redirecionar para o início)`, async ({ page }) => {
    await page.goto(secao.url);

    await expect(titulo(page, secao.nome)).toBeVisible();
    await expect.poll(() => caminho(page)).toBe(secao.url);

    // Sem tela anterior, "Voltar" leva para a lista do ambiente mesmo assim.
    await page.getByRole('button', { name: 'Voltar para Configurações' }).click();
    await expect(titulo(page, 'Configurações')).toBeVisible();
    await expect.poll(() => caminho(page)).toBe(LISTA);
  });
}

// Roda também no celular: há quem use teclado físico/Bluetooth no telefone.
test('abre seções pelo teclado: Enter e Espaço', async ({ page }) => {
  await page.goto(LISTA);
  await expect(titulo(page, 'Configurações')).toBeVisible();

  await tabAte(page, 'Backup e recuperação');
  await page.keyboard.press('Enter');
  await expect(titulo(page, 'Backup e recuperação')).toBeVisible();

  await page.goto(LISTA);
  await expect(titulo(page, 'Configurações')).toBeVisible();
  await tabAte(page, 'Alertas e e-mail');
  await page.keyboard.press('Space');
  await expect(titulo(page, 'Alertas e e-mail')).toBeVisible();
});

test('"Trocar ambiente" leva para a escolha de ambiente', async ({ page }) => {
  await page.goto(LISTA);

  await linha(page, 'Trocar ambiente').click();

  await expect.poll(() => caminho(page)).toBe('/workspaces?trocar=1');
  await expect(titulo(page, 'Escolher ambiente')).toBeVisible();
});

test('"Sair": Escape cancela e devolve o foco para a linha', async ({ page }) => {
  await page.goto(LISTA);
  await expect(titulo(page, 'Configurações')).toBeVisible();

  await tabAte(page, 'Sair');
  await page.keyboard.press('Enter');

  const dialogo = page.getByRole('dialog', { name: 'Sair do Mette Money?' });
  await expect(dialogo).toBeVisible();
  // Foco inicial no botão seguro: um Enter distraído não tira a pessoa do app.
  await expect(page.getByRole('button', { name: 'Continuar aqui' })).toBeFocused();

  await page.keyboard.press('Escape');

  await expect(dialogo).toBeHidden();
  await expect(linha(page, 'Sair')).toBeFocused();
  await expect.poll(() => caminho(page)).toBe(LISTA);
});

test('"Sair" confirmado leva para a tela de entrada', async ({ page }) => {
  await page.goto(LISTA);

  await linha(page, 'Sair').click();
  const dialogo = page.getByRole('dialog', { name: 'Sair do Mette Money?' });
  await dialogo.getByRole('button', { name: 'Sair', exact: true }).click();

  await expect(dialogo).toBeHidden();
  await expect.poll(() => caminho(page)).toBe('/login');
  await expect(titulo(page, 'Entrar')).toBeVisible();
});

test('o link do cabeçalho abre Configurações e o foco vai para o título', async ({ page }) => {
  await page.goto(`/w/${AMBIENTE}/home`);
  await expect(titulo(page, 'Início')).toBeVisible();

  const link = page.getByRole('banner').getByRole('link', { name: 'Configurações' });
  await link.focus();
  await page.keyboard.press('Enter');

  await expect.poll(() => caminho(page)).toBe(LISTA);
  await expect(titulo(page, 'Configurações')).toBeFocused();
  await expect(link).toHaveAttribute('aria-current', 'page');
  await expect(page).toHaveTitle('Configurações · Mette Money');

  // Abrir uma seção também leva o foco ao título dela.
  await linha(page, 'Relatórios e histórico').click();
  await expect(titulo(page, 'Relatórios e histórico')).toBeFocused();
  await expect(page).toHaveTitle('Relatórios e histórico · Mette Money');

  // De dentro da seção, o link volta para a lista.
  await link.click();
  await expect(titulo(page, 'Configurações')).toBeFocused();
  await expect.poll(() => caminho(page)).toBe(LISTA);

  // E o menu continua levando às abas; voltar às Configurações mostra a lista, não a última seção.
  await linha(page, 'Alertas e e-mail').click();
  await page.getByRole('navigation').getByRole('link', { name: 'Contas' }).click();
  await expect(titulo(page, 'Contas')).toBeVisible();
  await link.click();
  await expect(titulo(page, 'Configurações')).toBeVisible();
});

test('o Voltar do navegador sai da seção para a lista', async ({ page }) => {
  await page.goto(LISTA);
  for (const nome of ['Backup e recuperação', 'Dispositivos e segurança']) {
    await linha(page, nome).click();
    await expect(titulo(page, nome)).toBeVisible();

    await page.goBack();

    await expect(titulo(page, 'Configurações')).toBeVisible();
    await expect.poll(() => caminho(page)).toBe(LISTA);
  }
});

test('segurança aberta sem ambiente oferece a escolha de ambiente', async ({ page }) => {
  await page.goto('/settings/security');

  await page.getByRole('button', { name: 'Escolher ambiente' }).click();

  await expect(titulo(page, 'Escolher ambiente')).toBeVisible();
});

test.describe('320px', () => {
  test.use({ viewport: { width: 320, height: 800 } });

  test('cabeçalho, lista e seção cabem sem rolagem lateral', async ({ page }) => {
    for (const url of [LISTA, ...secoes.map((s) => s.url)]) {
      await page.goto(url);
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      const largura = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(largura).toBeLessThanOrEqual(320);
    }
    await page.goto(LISTA);
    const caixa = await page.getByRole('banner').getByRole('link', { name: 'Configurações' }).boundingBox();
    expect(caixa?.width).toBeGreaterThanOrEqual(44);
    expect((caixa?.x ?? 999) + (caixa?.width ?? 0)).toBeLessThanOrEqual(320);
  });
});
