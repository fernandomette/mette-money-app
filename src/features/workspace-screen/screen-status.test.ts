import { describe, expect, it, vi } from 'vitest';

import { resolveWorkspaceScreenStatus, simulatedStates, type ScreenStatusInput } from './screen-status';

const empty = { title: 'Nada aqui', message: 'Texto da tela.' };
const status = (extra: Partial<ScreenStatusInput>) =>
  resolveWorkspaceScreenStatus({
    simulated: undefined,
    isEmpty: false,
    empty,
    onRetry: () => {},
    onSwitchWorkspace: () => {},
    ...extra,
  });

describe('resolveWorkspaceScreenStatus', () => {
  it('com registros fica pronta; sem registros fica vazia com o texto da tela', () => {
    expect(status({})).toEqual({ kind: 'ready' });
    expect(status({ isEmpty: true })).toEqual({ kind: 'empty', ...empty });
  });

  it('liga cada estado simulado ao estado de tela do card #13', () => {
    expect(simulatedStates.map((simulated) => status({ simulated }).kind)).toEqual([
      'loading',
      'empty',
      'error',
      'offline',
      'conflict',
      'forbidden',
    ]);
  });

  it('estado simulado vale mais que a falta de registros', () => {
    expect(status({ simulated: 'erro', isEmpty: true }).kind).toBe('error');
  });

  it('erro, sem conexão e conflito tentam de novo; sem acesso troca de ambiente', () => {
    const onRetry = vi.fn();
    const onSwitchWorkspace = vi.fn();
    for (const simulated of ['erro', 'sem-conexao', 'conflito', 'sem-acesso'] as const) {
      const result = status({ simulated, onRetry, onSwitchWorkspace });
      if (result.kind === 'ready') throw new Error('deveria ser um estado');
      result.action?.onPress();
    }
    expect(onRetry).toHaveBeenCalledTimes(3);
    expect(onSwitchWorkspace).toHaveBeenCalledTimes(1);
  });
});
