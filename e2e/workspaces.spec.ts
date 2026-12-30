// Telas de ambientes e acesso inativo (card #15), em celular e desktop.
// Os cenários são DADOS FICTÍCIOS escolhidos pela URL (`?scenario=`), ver src/fixtures/workspaces.ts.
import { expect, test, type Page } from '@playwright/test';

/** Guarda erros de página e de console, para conferir no fim de cada teste. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(msg.text());
  });
  return errors;
}

async function choose(page: Page, field: string, option: string) {
  await page.getByRole('button', { name: new RegExp(`^${field}: `) }).click();
  await page.getByRole('radio', { name: option, exact: true }).click();
  await expect(page.getByRole('button', { name: `${field}: ${option}` })).toBeVisible();
}

const title = (page: Page, name: string) => page.getByRole('heading', { level: 1, name });

test.describe('/workspaces', () => {
  test('vários vínculos: lista só os ativos, com papel e status em texto', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/workspaces');

    await expect(title(page, 'Escolher ambiente')).toBeVisible();
    await expect(page.getByText('Você tem acesso a 3 ambientes. Escolha em qual quer entrar.')).toBeVisible();
    const list = page.getByRole('group', { name: 'Seus ambientes' });
    await expect(list.getByRole('button')).toHaveCount(3);
    await expect(list.getByRole('button', { name: 'Financeiro familiar, Proprietário, Ativo' })).toBeVisible();
    await expect(list.getByRole('button', { name: 'Casa de praia, Administrador, Ativo' })).toBeVisible();
    await expect(list.getByRole('button', { name: 'Outro ambiente, Membro, Ativo' })).toBeVisible();
    // Vínculo inativado não aparece: a lista mostra só vínculos permitidos.
    await expect(page.getByText('Ambiente antigo')).toHaveCount(0);
    // Sem menu de navegação nesta tela.
    await expect(page.getByRole('navigation')).toHaveCount(0);
    expect(errors).toEqual([]);
  });

  test('escolher um ambiente entra no app', async ({ page }) => {
    await page.goto('/workspaces');
    await page.getByRole('button', { name: /^Financeiro familiar/ }).click();
    await expect(page).toHaveURL(/\/w\/fixture-family\/home$/);
    await expect(title(page, 'Início')).toBeVisible();
  });

  test('ambiente sem dados de exemplo avisa, não mostra valores de outro e deixa voltar', async ({ page }) => {
    await page.goto('/workspaces');
    await page.getByRole('button', { name: /^Casa de praia/ }).click();
    await expect(page).toHaveURL(/\/w\/fixture-beach-house\/home$/);
    await expect(page.getByRole('status')).toContainText('Casa de praia: sem dados de exemplo');
    await expect(page.locator('body')).not.toContainText('R$');
    await page.getByRole('button', { name: 'Escolher outro ambiente' }).click();
    await expect(title(page, 'Escolher ambiente')).toBeVisible();
  });

  test('escolhe pelo teclado (Tab e Enter)', async ({ page }) => {
    await page.goto('/workspaces');
    const target = page.getByRole('button', { name: /^Outro ambiente/ });
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Tab');
      if (await target.evaluate((el) => el === document.activeElement)) break;
    }
    await expect(target).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/w\/fixture-other\/home$/);
  });

  test('um vínculo: entra direto; com ?switch=1 mostra a lista', async ({ page }) => {
    await page.goto('/workspaces?scenario=one');
    await expect(page).toHaveURL(/\/w\/fixture-family\/home$/);

    await page.goto('/workspaces?scenario=one&switch=1');
    await expect(page.getByText('Você tem acesso a 1 ambiente. Escolha em qual quer entrar.')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Financeiro familiar, Proprietário, Ativo' })).toBeVisible();
    // Sem autorização de criação, não oferece criar.
    await expect(page.getByRole('button', { name: 'Criar ambiente' })).toHaveCount(0);
  });

  test('zero vínculos sem autorização: aguardando convite', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/workspaces?scenario=none');

    await expect(page.getByRole('status')).toContainText('Aguardando convite');
    await expect(page.getByRole('button', { name: 'Criar ambiente' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Tenho um convite' }).click();
    await expect(page).toHaveURL(/\/invite$/);
    await expect(page.getByRole('button', { name: 'Aceitar convite' })).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('zero vínculos com autorização: convida a criar o primeiro', async ({ page }) => {
    await page.goto('/workspaces?scenario=none-authorized');

    await expect(page.getByRole('status')).toContainText('Crie seu primeiro ambiente');
    await expect(page.getByRole('button', { name: 'Tenho um convite' })).toBeVisible();
    await page.getByRole('button', { name: 'Criar ambiente' }).click();
    await expect(page).toHaveURL(/\/workspaces\/new\?scenario=none-authorized$/);
    await expect(title(page, 'Novo ambiente')).toBeVisible();
  });

  test('todos os vínculos bloqueados: vai para acesso inativo', async ({ page }) => {
    await page.goto('/workspaces?scenario=blocked');
    await expect(page).toHaveURL(/\/inactive\?/);
    await expect(page.getByRole('group', { name: 'Ambiente temporariamente bloqueado' })).toBeVisible();
  });
});

test.describe('/workspaces/new', () => {
  test('envio vazio mostra o resumo de erros e marca os campos', async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto('/workspaces/new');

    // Moeda e fuso já vêm sugeridos, como no protótipo.
    await expect(page.getByRole('button', { name: 'Moeda: Real (BRL)' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Fuso horário: Brasília (America/Sao_Paulo)' })).toBeVisible();

    await page.getByRole('button', { name: 'Criar ambiente' }).click();

    const alert = page.getByRole('alert').filter({ hasText: 'Corrija 2 campos' });
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('Informe um nome com pelo menos 2 caracteres.');
    await expect(alert).toContainText('Escolha o tipo do ambiente.');
    await expect(page.getByRole('textbox', { name: 'Nome' })).toHaveAttribute('aria-invalid', 'true');
    await expect(page).toHaveURL(/\/workspaces\/new$/);
    expect(errors).toEqual([]);
  });

  test('preenche e cria o ambiente', async ({ page }) => {
    await page.goto('/workspaces/new');

    await page.getByRole('textbox', { name: 'Nome' }).fill('Financeiro familiar');
    await choose(page, 'Tipo', 'Familiar');
    await choose(page, 'Moeda', 'Euro (EUR)');
    await choose(page, 'Fuso horário', 'Lisboa (Europe/Lisbon)');
    await page.getByRole('button', { name: 'Criar ambiente' }).click();

    await expect(page).toHaveURL(/\/w\/fixture-family\/home$/);
  });

  test('preenche só pelo teclado', async ({ page }) => {
    await page.goto('/workspaces/new');

    await page.getByRole('textbox', { name: 'Nome' }).focus();
    await page.keyboard.type('Casa');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('button', { name: 'Tipo: Selecionar' })).toBeFocused();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('radio', { name: 'Pessoal', exact: true })).toBeFocused();
    await page.keyboard.press('Enter');
    // Ao escolher, a lista fecha e o foco volta ao botão do campo.
    await expect(page.getByRole('button', { name: 'Tipo: Pessoal' })).toBeFocused();

    await page.getByRole('button', { name: 'Criar ambiente' }).focus();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/\/w\/fixture-family\/home$/);
  });

  test('cancelar volta para a lista de ambientes', async ({ page }) => {
    await page.goto('/workspaces/new');
    await page.getByRole('button', { name: 'Cancelar' }).click();
    await expect(page).toHaveURL(/\/workspaces\?/);
    await expect(title(page, 'Escolher ambiente')).toBeVisible();
  });

  test('sem autorização de criação: mostra sem acesso, sem formulário', async ({ page }) => {
    await page.goto('/workspaces/new?scenario=one');

    await expect(page.getByRole('alert')).toContainText('Sem autorização para criar ambiente');
    await expect(page.getByRole('textbox', { name: 'Nome' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Voltar para ambientes' }).click();
    await expect(page.getByText('Você tem acesso a 1 ambiente. Escolha em qual quer entrar.')).toBeVisible();
  });
});

test.describe('/inactive', () => {
  const cases = [
    { reason: 'user', title: 'Acesso temporariamente bloqueado', text: 'Seu usuário está inativo' },
    { reason: 'membership', title: 'Acesso a este ambiente bloqueado', text: 'Seu vínculo com este ambiente foi inativado' },
    { reason: 'workspace', title: 'Ambiente temporariamente bloqueado', text: 'bloqueado para todos os membros' },
  ] as const;

  for (const testCase of cases) {
    test(`motivo ${testCase.reason}: explica o bloqueio em texto e oferece sair`, async ({ page }) => {
      const errors = watchErrors(page);
      await page.goto(`/inactive?reason=${testCase.reason}&scenario=blocked`);

      await expect(title(page, 'Acesso inativo')).toBeVisible();
      const panel = page.getByRole('group', { name: testCase.title });
      await expect(panel).toContainText(testCase.text);
      await expect(panel).toContainText('Entre em contato com a administração');
      await expect(page.getByRole('button', { name: 'Sair' })).toBeVisible();
      // Sem outros vínculos ativos, não há para onde trocar.
      await expect(page.getByRole('button', { name: 'Escolher outro ambiente' })).toHaveCount(0);
      expect(errors).toEqual([]);
    });
  }

  test('usuário inativo vai para a tela cheia, mesmo com vínculos', async ({ page }) => {
    await page.goto('/workspaces?scenario=inactive-user');
    await expect(page).toHaveURL(/\/inactive\?/);
    await expect(page.getByRole('group', { name: 'Acesso temporariamente bloqueado' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Escolher outro ambiente' })).toHaveCount(0);
  });

  test('vínculo bloqueado com outros ambientes ativos: permite escolher outro', async ({ page }) => {
    await page.goto('/inactive?reason=membership&scenario=several');
    await page.getByRole('button', { name: 'Escolher outro ambiente' }).click();
    await expect(page.getByText('Você tem acesso a 3 ambientes. Escolha em qual quer entrar.')).toBeVisible();
  });

  test('motivo ausente ou inválido assume o bloqueio do usuário', async ({ page }) => {
    await page.goto('/inactive?reason=xyz');
    await expect(page.getByRole('group', { name: 'Acesso temporariamente bloqueado' })).toBeVisible();
  });

  test('sair leva para o login', async ({ page }) => {
    await page.goto('/inactive?reason=user');
    await page.getByRole('button', { name: 'Sair' }).click();
    await expect(page).toHaveURL(/\/login$/);
    await expect(page.getByRole('button', { name: 'Entrar' })).toBeVisible();
  });
});
