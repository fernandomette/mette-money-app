import { describe, expect, it } from 'vitest';

import { membershipListSchema, type MembershipRow } from './workspace';

// Linha fictícia no formato do banco (snake_case).
const row: MembershipRow = {
  role: 'proprietario',
  status: 'ativo',
  workspace: {
    id: 'ficticio-familia',
    name: 'Financeiro familiar',
    type: 'familiar',
    base_currency: 'BRL',
    timezone: 'America/Sao_Paulo',
    status: 'inativo',
  },
};

describe('membershipListSchema', () => {
  it('converte o formato do banco para o domínio', () => {
    expect(membershipListSchema.parse([row])).toEqual([
      {
        workspaceId: 'ficticio-familia',
        workspaceName: 'Financeiro familiar',
        role: 'proprietario',
        status: 'ativo',
        workspaceStatus: 'inativo',
      },
    ]);
  });

  it('recusa resposta fora do formato', () => {
    const wrongCurrency = { ...row, workspace: { ...row.workspace, base_currency: 'XYZ' } };
    const wrongRole = { ...row, role: 'master' };
    const wrongZone = { ...row, workspace: { ...row.workspace, timezone: 'Lua/Base' } };
    for (const bad of [wrongCurrency, wrongRole, wrongZone, { role: 'proprietario' }, null]) {
      expect(membershipListSchema.safeParse([bad]).success).toBe(false);
    }
  });
});
