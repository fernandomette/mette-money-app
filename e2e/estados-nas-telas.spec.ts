// Estados de tela (card #13) nas cinco abas do ambiente, em celular e desktop.
// `?estado=` só existe na Etapa 01, para abrir cada estado direto (dados fictícios).
import { expect, test, type Page } from '@playwright/test';

const AMBIENTE = '/w/ficticio-familia';

const telas = [
  { rota: 'home', titulo: 'Início', vazio: 'Nada para resumir ainda' },
  { rota: 'monthly', titulo: 'Mensal', vazio: 'Nenhuma despesa ou receita no mês' },
  { rota: 'new', titulo: 'Lançar', vazio: 'Cadastre uma conta antes de lançar' },
  { rota: 'cards', titulo: 'Cartões', vazio: 'Nenhum cartão cadastrado' },
  { rota: 'accounts', titulo: 'Contas', vazio: 'Nenhuma conta cadastrada' },
] as const;

const conteudo = (page: Page) => page.getByRole('main');
const titulo = (page: Page) => page.getByRole('heading', { level: 1 });

function coletarErros(page: Page) {
  const erros: string[] = [];
  page.on('pageerror', (erro) => erros.push(erro.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') erros.push(msg.text());
  });
  return erros;
}

for (const tela of telas) {
  test(`${tela.titulo}: cada estado aparece no lugar dos dados, com o título e o menu`, async ({ page }) => {
    const erros = coletarErros(page);
    const casos = [
      { estado: 'carregando', papel: 'status', texto: 'Carregando' },
      { estado: 'vazio', papel: 'status', texto: tela.vazio },
      { estado: 'erro', papel: 'alert', texto: 'Não foi possível carregar' },
      { estado: 'sem-conexao', papel: 'alert', texto: 'Sem conexão' },
      { estado: 'conflito', papel: 'alert', texto: 'Registro alterado por outra pessoa' },
      { estado: 'sem-acesso', papel: 'alert', texto: 'Sem acesso' },
    ] as const;

    for (const caso of casos) {
      await page.goto(`${AMBIENTE}/${tela.rota}?estado=${caso.estado}`);
      await expect(conteudo(page).getByRole(caso.papel)).toContainText(caso.texto);
      await expect(titulo(page)).toHaveText(tela.titulo);
      await expect(page.getByRole('navigation', { name: 'Navegação principal' })).toBeVisible();
      await expect(conteudo(page)).not.toContainText('R$');
    }
    expect(erros).toEqual([]);
  });
}

test('"Tentar de novo" pelo teclado mostra os dados e leva o foco ao título', async ({ page }) => {
  await page.goto(`${AMBIENTE}/accounts?estado=erro`);
  await page.getByRole('button', { name: 'Tentar de novo' }).focus();
  await page.keyboard.press('Enter');

  await expect(page.getByRole('group', { name: 'Disponível' })).toContainText('R$ 8.450,00');
  await expect(page).toHaveURL(new RegExp(`${AMBIENTE}/accounts$`));
  await expect(titulo(page)).toBeFocused();
});

test('"Sem acesso" leva à escolha de ambiente', async ({ page }) => {
  await page.goto(`${AMBIENTE}/cards?estado=sem-acesso`);
  await page.getByRole('button', { name: 'Escolher outro ambiente' }).click();
  await expect(page).toHaveURL(/\/workspaces\?trocar=1$/);
});

test('tela vazia oferece o próximo passo', async ({ page }) => {
  await page.goto(`${AMBIENTE}/monthly?estado=vazio`);
  await conteudo(page).getByRole('button', { name: 'Adicionar despesa ou receita' }).click();
  await expect(titulo(page)).toHaveText('Lançar');
  await expect(page.getByRole('button', { name: 'Salvar lançamento' })).toBeVisible();
});

test('trocar de aba sai do estado simulado, e valor desconhecido é ignorado', async ({ page }) => {
  await page.goto(`${AMBIENTE}/home?estado=erro`);
  await page.getByRole('navigation', { name: 'Navegação principal' }).getByRole('link', { name: 'Contas' }).click();
  await expect(page.getByRole('group', { name: 'Disponível' })).toContainText('R$ 8.450,00');

  await page.goto(`${AMBIENTE}/accounts?estado=qualquer`);
  await expect(page.getByRole('group', { name: 'Disponível' })).toContainText('R$ 8.450,00');
});
