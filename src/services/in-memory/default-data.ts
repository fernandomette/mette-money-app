/**
 * DADOS FICTÍCIOS — conjunto mínimo dos adaptadores em memória na Etapa 01 (card #18).
 *
 * Nenhuma pessoa, e-mail ou valor real. São os mesmos vínculos do cenário `several` de
 * `src/fixtures/workspaces.ts` (conferido em `tests/fixture-adapters.test.ts`), escritos no
 * formato do banco. Os serviços não importam `@/fixtures`: quem quiser outro conjunto passa
 * `fixtureData` ao `createServices`.
 */
import type { FixtureData, FixtureUser, FixtureWorkspaceRow } from './types';

export const fixtureUser: FixtureUser = {
  id: 'fixture-user-1',
  email: 'pessoa@exemplo.com',
  displayName: 'Pessoa Fictícia',
  status: 'active',
  deviceVerified: true,
  canCreateWorkspace: true,
};

const common = { base_currency: 'BRL', timezone: 'America/Sao_Paulo', status: 'active' } as const;

const workspaces: FixtureWorkspaceRow[] = [
  { id: 'fixture-family', name: 'Financeiro familiar', type: 'family', ...common },
  { id: 'fixture-beach-house', name: 'Casa de praia', type: 'shared', ...common },
  { id: 'fixture-other', name: 'Outro ambiente', type: 'personal', ...common },
  { id: 'fixture-old', name: 'Ambiente antigo', type: 'personal', ...common },
];

export const defaultFixtureData: FixtureData = {
  users: [fixtureUser],
  workspaces,
  memberships: [
    { user_id: fixtureUser.id, workspace_id: 'fixture-family', role: 'owner', status: 'active' },
    { user_id: fixtureUser.id, workspace_id: 'fixture-beach-house', role: 'admin', status: 'active' },
    { user_id: fixtureUser.id, workspace_id: 'fixture-other', role: 'member', status: 'active' },
    { user_id: fixtureUser.id, workspace_id: 'fixture-old', role: 'member', status: 'inactive' },
  ],
};
