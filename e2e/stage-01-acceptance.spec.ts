// Aceite da Etapa 01 (card #20): o que toda rota precisa ter, em 320, 768 e 1024px.
import { expect, test } from '@playwright/test';

const WORKSPACE = '/w/fixture-family';

const routes = [
  { url: '/login', title: 'Entrar' },
  { url: '/recover', title: 'Recuperar senha' },
  { url: '/recover?state=new-password', title: 'Criar senha nova' },
  { url: '/invite', title: 'Aceitar convite' },
  { url: '/verify', title: 'Novo dispositivo' },
  { url: '/workspaces', title: 'Escolher ambiente' },
  { url: '/workspaces/new', title: 'Novo ambiente' },
  { url: '/inactive?reason=user', title: 'Acesso inativo' },
  { url: '/components', title: 'Componentes base' },
  { url: '/settings/security', title: 'Dispositivos e segurança' },
  { url: '/w/unknown/home', title: 'Ambiente indisponível' },
  { url: '/w/fixture-beach-house/home', title: 'Ambiente indisponível' },
  { url: `${WORKSPACE}/home`, title: 'Início' },
  { url: `${WORKSPACE}/monthly`, title: 'Mensal' },
  { url: `${WORKSPACE}/new`, title: 'Lançar' },
  { url: `${WORKSPACE}/cards`, title: 'Cartões' },
  { url: `${WORKSPACE}/accounts`, title: 'Contas' },
  { url: `${WORKSPACE}/settings`, title: 'Configurações' },
  { url: `${WORKSPACE}/settings/members`, title: 'Ambiente e membros' },
  { url: `${WORKSPACE}/settings/categories`, title: 'Categorias e recorrências' },
  { url: `${WORKSPACE}/settings/alerts`, title: 'Alertas e e-mail' },
  { url: `${WORKSPACE}/backups`, title: 'Backup e recuperação' },
  { url: `${WORKSPACE}/reports`, title: 'Relatórios e histórico' },
] as const;

for (const width of [320, 768, 1024]) {
  test.describe(`${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    for (const { url, title } of routes) {
      test(`${url}: idioma, títulos, região principal, área de toque e console`, async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        page.on('console', (msg) => {
          if (msg.type() === 'error') errors.push(msg.text());
        });
        await page.goto(url);

        await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
        await expect(page).toHaveTitle(`${title} · Mette Money`);
        await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
        await expect(page.getByRole('main')).toHaveCount(1);
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);

        const controls = page.locator('a[href], button, input, [role="button"], [role="link"]');
        for (const control of await controls.filter({ visible: true }).all()) {
          const box = await control.boundingBox();
          // "Pular para o conteúdo" tem 1px até receber foco: só aparece para o teclado.
          if (!box || box.width <= 1) continue;
          const name = await control.evaluate((e) => e.getAttribute('aria-label') ?? e.textContent);
          expect(Math.round(box.width), `largura de "${name}"`).toBeGreaterThanOrEqual(44);
          expect(Math.round(box.height), `altura de "${name}"`).toBeGreaterThanOrEqual(44);
        }
        expect(errors).toEqual([]);
      });
    }
  });
}

test('link de acesso mostra contorno de 2px ao receber foco pelo teclado', async ({ page }) => {
  await page.goto('/login');
  const link = page.getByRole('link', { name: 'Esqueci minha senha' });
  const password = page.getByRole('textbox', { name: 'Senha' });
  await expect(password).toBeVisible();
  await expect(async () => {
    await password.focus();
    await page.keyboard.press('Tab');
    if (!(await link.evaluate((e) => e === document.activeElement))) await page.keyboard.press('Tab');
    await expect(link).toBeFocused({ timeout: 500 });
  }).toPass();
  await expect(link).toHaveCSS('outline-style', 'solid');
  await expect(link).toHaveCSS('outline-width', '2px');
});

// `/_sitemap` responde 200 porque um arquivo nosso ocupa a página que o Expo Router criaria.
for (const { url, status } of [
  { url: '/does-not-exist', status: 404 },
  { url: '/_sitemap', status: 200 },
]) {
  test(`${url}: página não encontrada em português, sem lista de rotas, com saída`, async ({ page }) => {
    const response = await page.goto(url);
    expect(response?.status()).toBe(status);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Página não encontrada');
    await expect(page.getByRole('link')).toHaveCount(0);
    await page.getByRole('button', { name: 'Ir para a entrada' }).click();
    await expect(page).toHaveURL(/\/login$/);
  });
}
