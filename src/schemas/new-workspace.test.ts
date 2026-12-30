import { describe, expect, it } from 'vitest';

import { newWorkspaceInitialValues, newWorkspaceSchema } from './new-workspace';

const valid = { name: '  Financeiro familiar  ', type: 'family', currency: 'BRL', timezone: 'America/Sao_Paulo' };

describe('newWorkspaceSchema', () => {
  it('aceita dados válidos e tira espaços do nome', () => {
    expect(newWorkspaceSchema.parse(valid)).toEqual({ ...valid, name: 'Financeiro familiar' });
  });

  it('valores iniciais pedem nome e tipo, com moeda e fuso sugeridos', () => {
    const result = newWorkspaceSchema.safeParse(newWorkspaceInitialValues);
    expect(result.success).toBe(false);
    const fields = result.error?.issues.map((issue) => issue.path[0]);
    expect(fields).toEqual(['name', 'type']);
  });

  it('nome curto, longo ou só de espaços é recusado', () => {
    expect(newWorkspaceSchema.safeParse({ ...valid, name: ' a ' }).success).toBe(false);
    expect(newWorkspaceSchema.safeParse({ ...valid, name: '    ' }).success).toBe(false);
    expect(newWorkspaceSchema.safeParse({ ...valid, name: 'x'.repeat(61) }).success).toBe(false);
    expect(newWorkspaceSchema.safeParse({ ...valid, name: 'x'.repeat(60) }).success).toBe(true);
  });

  it('tipo, moeda e fuso fora da lista são recusados com mensagem em português', () => {
    const result = newWorkspaceSchema.safeParse({ ...valid, type: 'mei', currency: 'JPY', timezone: 'Mars/Base' });
    expect(result.error?.issues.map((issue) => issue.message)).toEqual([
      'Escolha o tipo do ambiente.',
      'Escolha a moeda do ambiente.',
      'Escolha o fuso horário.',
    ]);
  });
});
