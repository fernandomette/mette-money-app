import { describe, expect, it } from 'vitest';

import { decideWorkspaceEntry, type WorkspaceMembership } from './entry';

// Vínculos de teste: só dados fictícios.
const membership = (id: string, extra: Partial<WorkspaceMembership> = {}): WorkspaceMembership => ({
  workspaceId: id,
  workspaceName: `Ambiente ${id}`,
  role: 'member',
  status: 'active',
  workspaceStatus: 'active',
  ...extra,
});

describe('decideWorkspaceEntry', () => {
  it('zero vínculos: aguarda convite', () => {
    expect(decideWorkspaceEntry({ userStatus: 'active', memberships: [] })).toEqual({ kind: 'await-invitation' });
  });

  it('um vínculo ativo: entra direto', () => {
    const entry = decideWorkspaceEntry({ userStatus: 'active', memberships: [membership('a')] });
    expect(entry).toEqual({ kind: 'enter-directly', workspace: membership('a') });
  });

  it('vários vínculos ativos: sempre escolher', () => {
    const entry = decideWorkspaceEntry({ userStatus: 'active', memberships: [membership('a'), membership('b')] });
    expect(entry).toEqual({ kind: 'choose', workspaces: [membership('a'), membership('b')] });
  });

  it('ignora vínculos e ambientes inativos na contagem', () => {
    const entry = decideWorkspaceEntry({
      userStatus: 'active',
      memberships: [membership('a'), membership('b', { status: 'inactive' }), membership('c', { workspaceStatus: 'inactive' })],
    });
    expect(entry).toEqual({ kind: 'enter-directly', workspace: membership('a') });
  });

  it('usuário inativo é bloqueado mesmo com vínculos ativos', () => {
    const entry = decideWorkspaceEntry({ userStatus: 'inactive', memberships: [membership('a'), membership('b')] });
    expect(entry).toEqual({ kind: 'blocked', reason: 'user' });
  });

  it('só vínculos bloqueados: mostra acesso inativo com o motivo', () => {
    expect(
      decideWorkspaceEntry({ userStatus: 'active', memberships: [membership('a', { status: 'inactive' })] }),
    ).toEqual({ kind: 'blocked', reason: 'membership' });
    expect(
      decideWorkspaceEntry({ userStatus: 'active', memberships: [membership('a', { workspaceStatus: 'inactive' })] }),
    ).toEqual({ kind: 'blocked', reason: 'workspace' });
  });
});
