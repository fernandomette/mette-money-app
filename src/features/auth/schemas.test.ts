import { describe, expect, it } from 'vitest';

import { readState } from './read-state';
import { inviteSchema, loginSchema, recoverSchema, verifySchema } from './schemas';

describe('loginSchema', () => {
  it('aceita e normaliza o e-mail para minúsculas e sem espaços', () => {
    const result = loginSchema.parse({ email: '  Pessoa@Exemplo.COM ', password: 'x' });
    expect(result.email).toBe('pessoa@exemplo.com');
  });

  it('exige e-mail e senha', () => {
    const result = loginSchema.safeParse({ email: '', password: '' });
    expect(result.success).toBe(false);
    const messages = result.error?.issues.map((issue) => issue.message);
    expect(messages).toEqual(['Informe o e-mail.', 'Informe a senha.']);
  });

  it('recusa e-mail sem formato válido', () => {
    const result = recoverSchema.safeParse({ email: 'pessoa@' });
    expect(result.error?.issues[0]?.message).toBe('Informe um e-mail válido, como nome@exemplo.com.');
  });
});

describe('inviteSchema', () => {
  it('exige senha com pelo menos 8 caracteres', () => {
    const result = inviteSchema.safeParse({ password: 'curta', confirmation: 'curta' });
    expect(result.error?.issues[0]?.message).toBe('A senha precisa ter pelo menos 8 caracteres.');
  });

  it('aponta a confirmação diferente no campo de confirmação', () => {
    const result = inviteSchema.safeParse({ password: 'senha-longa', confirmation: 'outra-senha' });
    expect(result.error?.issues[0]).toMatchObject({ path: ['confirmation'], message: 'As senhas não são iguais.' });
  });

  it('aceita senhas iguais', () => {
    expect(inviteSchema.safeParse({ password: 'senha-longa', confirmation: 'senha-longa' }).success).toBe(true);
  });
});

describe('verifySchema', () => {
  it('aceita código com espaço colado do e-mail', () => {
    expect(verifySchema.parse({ code: '123 456', device: 'Meu celular' }).code).toBe('123456');
  });

  it.each(['12345', '1234567', 'abcdef'])('recusa o código %s', (code) => {
    const result = verifySchema.safeParse({ code, device: 'Meu celular' });
    expect(result.error?.issues[0]?.message).toBe('O código tem 6 números.');
  });

  it('exige nome do dispositivo de até 40 caracteres', () => {
    expect(verifySchema.safeParse({ code: '123456', device: '  ' }).success).toBe(false);
    expect(verifySchema.safeParse({ code: '123456', device: 'x'.repeat(41) }).success).toBe(false);
  });
});

describe('readState', () => {
  const allowed = ['expired', 'invalid'] as const;

  it('devolve o estado permitido', () => {
    expect(readState('expired', allowed)).toBe('expired');
    expect(readState(['invalid', 'expired'], allowed)).toBe('invalid');
  });

  it('ignora valor ausente ou desconhecido', () => {
    expect(readState(undefined, allowed)).toBeUndefined();
    expect(readState('qualquer', allowed)).toBeUndefined();
  });
});
