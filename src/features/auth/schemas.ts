/**
 * Regras dos formulários de acesso (card #14). Só formato: quem confere se a senha está certa
 * ou se o código vale é o servidor, na Etapa 02.
 */
import { z } from 'zod';

const email = z
  .string()
  .trim()
  .min(1, 'Informe o e-mail.')
  .pipe(z.email('Informe um e-mail válido, como nome@exemplo.com.'))
  // E-mail é comparado sempre em minúsculas (spec seção 3: e-mail normalizado).
  .transform((value) => value.toLowerCase());

/** Mínimo de caracteres da senha nova (proposta; a regra final fica na Etapa 02). */
export const minPasswordLength = 8;

const newPassword = z.string().min(minPasswordLength, `A senha precisa ter pelo menos ${minPasswordLength} caracteres.`);

/** Senha nova + confirmação, usada no convite e na redefinição. */
const passwordWithConfirmation = z
  .object({ password: newPassword, confirmation: z.string().min(1, 'Repita a senha.') })
  .refine((data) => data.password === data.confirmation, {
    path: ['confirmation'],
    message: 'As senhas não são iguais.',
  });

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe a senha.'),
});

export const recoverSchema = z.object({ email });

export const newPasswordSchema = passwordWithConfirmation;

export const inviteSchema = passwordWithConfirmation;

export const verifySchema = z.object({
  code: z
    .string()
    // Aceita "123 456" colado do e-mail.
    .transform((value) => value.replace(/\s/g, ''))
    .pipe(z.string().regex(/^\d{6}$/, 'O código tem 6 números.')),
  device: z
    .string()
    .trim()
    .min(1, 'Dê um nome ao dispositivo, como "Meu celular".')
    .max(40, 'Use no máximo 40 caracteres.'),
});
