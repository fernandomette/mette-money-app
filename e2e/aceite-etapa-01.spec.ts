// Aceite da Etapa 01 (card #20): o que toda rota precisa ter, em 320, 768 e 1024px.
import { expect, test } from '@playwright/test';

const AMBIENTE = '/w/ficticio-familia';

const rotas = [
  { url: '/login', titulo: 'Entrar' },
  { url: '/recover', titulo: 'Recuperar senha' },
  { url: '/recover?estado=nova-senha', titulo: 'Criar senha nova' },
  { url: '/invite', titulo: 'Aceitar convite' },
  { url: '/verify', titulo: 'Novo dispositivo' },
  { url: '/workspaces', titulo: 'Escolher ambiente' },
  { url: '/workspaces/new', titulo: 'Novo ambiente' },
  { url: '/inactive?motivo=usuario', titulo: 'Acesso inativo' },
  { url: '/componentes', titulo: 'Componentes base' },
  { url: '/settings/security', titulo: 'Dispositivos e segurança' },
  { url: '/w/desconhecido/home', titulo: 'Ambiente indisponível' },
  { url: '/w/ficticio-casa-praia/home', titulo: 'Ambiente indisponível' },
  { url: `${AMBIENTE}/home`, titulo: 'Início' },
  { url: `${AMBIENTE}/monthly`, titulo: 'Mensal' },
  { url: `${AMBIENTE}/new`, titulo: 'Lançar' },
  { url: `${AMBIENTE}/cards`, titulo: 'Cartões' },
  { url: `${AMBIENTE}/accounts`, titulo: 'Contas' },
  { url: `${AMBIENTE}/settings`, titulo: 'Configurações' },
  { url: `${AMBIENTE}/settings/members`, titulo: 'Ambiente e membros' },
  { url: `${AMBIENTE}/settings/categories`, titulo: 'Categorias e recorrências' },
  { url: `${AMBIENTE}/settings/alerts`, titulo: 'Alertas e e-mail' },
  { url: `${AMBIENTE}/backups`, titulo: 'Backup e recuperação' },
  { url: `${AMBIENTE}/reports`, titulo: 'Relatórios e histórico' },
] as const;

for (const largura of [320, 768, 1024]) {
  test.describe(`${largura}px`, () => {
    test.use({ viewport: { width: largura, height: 800 } });

    for (const { url, titulo } of rotas) {
      test(`${url}: idioma, títulos, região principal, área de toque e console`, async ({ page }) => {
        const erros: string[] = [];
        page.on('pageerror', (erro) => erros.push(erro.message));
        page.on('console', (msg) => {
          if (msg.type() === 'error') erros.push(msg.text());
        });
        await page.goto(url);

        await expect(page.getByRole('heading', { level: 1 })).toHaveText(titulo);
        await expect(page).toHaveTitle(`${titulo} · Mette Money`);
        await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
        await expect(page.getByRole('main')).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(largura);

        const controles = page.locator('a[href], button, input, [role="button"], [role="link"]');
        for (const controle of await controles.filter({ visible: true }).all()) {
          const caixa = await controle.boundingBox();
          // "Pular para o conteúdo" tem 1px até receber foco: só aparece para o teclado.
          if (!caixa || caixa.width <= 1) continue;
          const nome = await controle.evaluate((e) => e.getAttribute('aria-label') ?? e.textContent);
          expect(Math.round(caixa.width), `largura de "${nome}"`).toBeGreaterThanOrEqual(44);
          expect(Math.round(caixa.height), `altura de "${nome}"`).toBeGreaterThanOrEqual(44);
        }
        expect(erros).toEqual([]);
      });
    }
  });
}

test('link de acesso mostra contorno de 2px ao receber foco pelo teclado', async ({ page }) => {
  await page.goto('/login');
  const link = page.getByRole('link', { name: 'Esqueci minha senha' });
  const senha = page.getByRole('textbox', { name: 'Senha' });
  await expect(senha).toBeVisible();
  await expect(async () => {
    await senha.focus();
    await page.keyboard.press('Tab');
    if (!(await link.evaluate((e) => e === document.activeElement))) await page.keyboard.press('Tab');
    await expect(link).toBeFocused({ timeout: 500 });
  }).toPass();
  await expect(link).toHaveCSS('outline-style', 'solid');
  await expect(link).toHaveCSS('outline-width', '2px');
});

// `/_sitemap` responde 200 porque um arquivo nosso ocupa a página que o Expo Router criaria.
for (const { url, status } of [
  { url: '/nao-existe', status: 404 },
  { url: '/_sitemap', status: 200 },
]) {
  test(`${url}: página não encontrada em português, sem lista de rotas, com saída`, async ({ page }) => {
    const resposta = await page.goto(url);
    expect(resposta?.status()).toBe(status);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
    await expect(page.getByRole('link')).toHaveCount(0);
    await page.getByRole('button', { name: 'Ir para a entrada' }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
}
