/**
 * DADOS FICTÍCIOS — conjunto mínimo dos adaptadores em memória na Etapa 01 (card #18).
 *
 * Nenhuma pessoa, e-mail ou valor real. São os mesmos vínculos do cenário `varios` de
 * `src/fixtures/workspaces.ts` (conferido em `tests/adaptadores-fixtures.test.ts`), escritos no
 * formato do banco. Os serviços não importam `@/fixtures`: quem quiser outro conjunto passa
 * `fixtureData` ao `createServices`.
 */
import type { FixtureData, FixtureUser, FixtureWorkspaceRow } from './types';

export const fixtureUser: FixtureUser = {
  id: 'ficticio-usuario-1',
  email: 'pessoa@exemplo.com',
  displayName: 'Pessoa Fictícia',
  status: 'ativo',
  deviceVerified: true,
  canCreateWorkspace: true,
};

const common = { base_currency: 'BRL', timezone: 'America/Sao_Paulo', status: 'ativo' } as const;

const workspaces: FixtureWorkspaceRow[] = [
  { id: 'ficticio-familia', name: 'Financeiro familiar', type: 'familiar', ...common },
  { id: 'ficticio-casa-praia', name: 'Casa de praia', type: 'compartilhado', ...common },
  { id: 'ficticio-outro', name: 'Outro ambiente', type: 'pessoal', ...common },
  { id: 'ficticio-antigo', name: 'Ambiente antigo', type: 'pessoal', ...common },
];

export const defaultFixtureData: FixtureData = {
  users: [fixtureUser],
  workspaces,
  memberships: [
    { user_id: fixtureUser.id, workspace_id: 'ficticio-familia', role: 'proprietario', status: 'ativo' },
    { user_id: fixtureUser.id, workspace_id: 'ficticio-casa-praia', role: 'admin', status: 'ativo' },
    { user_id: fixtureUser.id, workspace_id: 'ficticio-outro', role: 'membro', status: 'ativo' },
    { user_id: fixtureUser.id, workspace_id: 'ficticio-antigo', role: 'membro', status: 'inativo' },
  ],
};
