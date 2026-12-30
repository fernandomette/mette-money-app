import { describe, expect, it } from 'vitest';

import { decideWorkspaceEntry } from '@/domain/workspace';

import { resolveWorkspaceScenarioName, workspaceScenarios } from './workspaces';

describe('fixtures de ambientes (fictícias)', () => {
  it('cada cenário leva à entrada que o nome promete', () => {
    const entry = (name: keyof typeof workspaceScenarios) => decideWorkspaceEntry(workspaceScenarios[name]).kind;
    expect(entry('several')).toBe('choose');
    expect(entry('one')).toBe('enter-directly');
    expect(entry('none')).toBe('await-invitation');
    expect(entry('none-authorized')).toBe('await-invitation');
    expect(entry('blocked')).toBe('blocked');
    expect(entry('inactive-user')).toBe('blocked');
  });

  it('ids são marcados como fictícios', () => {
    for (const scenario of Object.values(workspaceScenarios)) {
      for (const membership of scenario.memberships) expect(membership.workspaceId).toMatch(/^fixture-/);
    }
  });

  it('cenário ausente, repetido ou desconhecido cai no padrão', () => {
    expect(resolveWorkspaceScenarioName(undefined)).toBe('several');
    expect(resolveWorkspaceScenarioName('xyz')).toBe('several');
    expect(resolveWorkspaceScenarioName(['one', 'none'])).toBe('one');
    expect(resolveWorkspaceScenarioName('none')).toBe('none');
  });
});
