import { describe, expect, it } from 'vitest';

import { AppError } from '@/domain/errors';

import { createFixtureBackend } from '../backend/fixture-backend';
import { contractScenario as s, describeBackendContract } from '../contracts/backend.contract';
import { describeSessionContract } from '../contracts/session.contract';
import { createFixtureSession, sessionForFixtureUser } from '../session/fixture-session';
import { defaultFixtureData, fixtureUser } from './default-data';
import type { FixtureData, FixtureUser } from './types';

// DADOS FICTÍCIOS do cenário de contrato.
function user(id: string, canCreateWorkspace: boolean): FixtureUser {
  return {
    id,
    email: `${id}@exemplo.com`,
    displayName: id,
    status: 'ativo',
    deviceVerified: true,
    canCreateWorkspace,
  };
}

function workspace(id: string) {
  return {
    id,
    name: `Ambiente ${id}`,
    type: 'familiar',
    base_currency: 'BRL',
    timezone: 'America/Sao_Paulo',
    status: 'ativo',
  } as const;
}

const contractData: FixtureData = {
  users: [user(s.userA, true), user(s.userB, false)],
  workspaces: [workspace(s.workspaceA), workspace(s.workspaceB), workspace(s.workspaceInactive)],
  memberships: [
    { user_id: s.userA, workspace_id: s.workspaceA, role: 'proprietario', status: 'ativo' },
    { user_id: s.userA, workspace_id: s.workspaceInactive, role: 'membro', status: 'inativo' },
    { user_id: s.userB, workspace_id: s.workspaceB, role: 'proprietario', status: 'ativo' },
  ],
};

describeSessionContract('fixtures', async () => {
  const expected = sessionForFixtureUser(fixtureUser);
  return { adapter: createFixtureSession(expected), expected };
});

describeBackendContract('fixtures', async () => {
  const session = createFixtureSession(null);
  const backend = createFixtureBackend({ data: contractData, session });
  return {
    backend,
    async signIn(userId) {
      const found = contractData.users.find((u) => u.id === userId);
      await session.signInAs(found ? sessionForFixtureUser(found) : null);
    },
  };
});

describe('backend de fixtures', () => {
  function build(data: FixtureData = defaultFixtureData) {
    const session = createFixtureSession(sessionForFixtureUser(fixtureUser));
    return createFixtureBackend({ data, session });
  }

  it('os dados padrão passam na validação', async () => {
    const list = await build().listWorkspaces();
    expect(list.map((m) => m.workspaceId)).toEqual([
      'ficticio-familia',
      'ficticio-casa-praia',
      'ficticio-outro',
      'ficticio-antigo',
    ]);
  });

  it('dados fora do formato viram erro de validação, nunca valor na tela', async () => {
    const broken: FixtureData = {
      ...defaultFixtureData,
      workspaces: [{ ...workspace('ficticio-familia'), base_currency: 'XYZ' }],
    };
    await expect(build(broken).listWorkspaces()).rejects.toMatchObject({ kind: 'validation' });
  });

  it('simula falhas para os estados de tela', async () => {
    const backend = build();
    backend.setSimulation({ failure: 'offline' });
    await expect(backend.listWorkspaces()).rejects.toBeInstanceOf(AppError);
    await expect(backend.listWorkspaces()).rejects.toMatchObject({ kind: 'offline' });
    backend.setSimulation({});
    await expect(backend.listWorkspaces()).resolves.toHaveLength(4);
  });

  it('usuário inativo não lê nada', async () => {
    const data: FixtureData = { ...defaultFixtureData, users: [{ ...fixtureUser, status: 'inativo' }] };
    await expect(build(data).listWorkspaces()).rejects.toMatchObject({ kind: 'forbidden' });
  });

  it('cada instância tem sua cópia dos dados', async () => {
    const a = build();
    await a.createWorkspace({ nome: 'Novo', tipo: 'pessoal', moeda: 'BRL', fuso: 'Europe/Lisbon' });
    expect(await a.listWorkspaces()).toHaveLength(5);
    expect(await build().listWorkspaces()).toHaveLength(4);
    expect(defaultFixtureData.workspaces).toHaveLength(4);
  });

  it('todos os e-mails fictícios usam @exemplo.com', () => {
    for (const u of defaultFixtureData.users) expect(u.email).toMatch(/@exemplo\.com$/);
  });
});
