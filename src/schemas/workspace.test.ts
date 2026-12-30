import { describe, expect, it } from 'vitest';

import { membershipListSchema, type MembershipRow } from './workspace';

// Linha fictícia no formato do banco (snake_case).
const row: MembershipRow = {
  role: 'owner',
  status: 'active',
  workspace: {
    id: 'fixture-family',
    name: 'Financeiro familiar',
    type: 'family',
    base_currency: 'BRL',
    timezone: 'America/Sao_Paulo',
    status: 'inactive',
  },
};

describe('membershipListSchema', () => {
  it('converte o formato do banco para o domínio', () => {
    expect(membershipListSchema.parse([row])).toEqual([
      {
        workspaceId: 'fixture-family',
        workspaceName: 'Financeiro familiar',
        role: 'owner',
        status: 'active',
        workspaceStatus: 'inactive',
      },
    ]);
  });

  it('recusa resposta fora do formato', () => {
    const wrongCurrency = { ...row, workspace: { ...row.workspace, base_currency: 'XYZ' } };
    const wrongRole = { ...row, role: 'master' };
    const wrongZone = { ...row, workspace: { ...row.workspace, timezone: 'Lua/Base' } };
    for (const bad of [wrongCurrency, wrongRole, wrongZone, { role: 'owner' }, null]) {
      expect(membershipListSchema.safeParse([bad]).success).toBe(false);
    }
  });
});
