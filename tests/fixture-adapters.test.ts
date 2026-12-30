import { describe, expect, it } from 'vitest';

import { workspaceScenarios } from '@/fixtures/workspaces';
import { createServices } from '@/services/create-services';

// Os serviços não importam `@/fixtures`; este teste garante que as duas fontes fictícias não se
// separem: trocar a tela /workspaces para `useWorkspaces()` não pode mudar o que aparece.
describe('adaptador de fixtures x fixtures das telas', () => {
  it('devolve os mesmos vínculos do cenário "varios"', async () => {
    const { backend } = createServices({ config: { backend: 'fixtures' } });
    expect(await backend.listWorkspaces()).toEqual(workspaceScenarios.several.memberships);
  });
});
