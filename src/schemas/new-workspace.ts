/**
 * Formulário "Novo ambiente" (spec seção 10.1): nome, tipo, moeda e fuso.
 * A tabela `workspaces` guarda `name, type, base_currency, timezone` (spec seção 7).
 * O usuário sempre "digita" texto (o Select também entrega texto); o schema valida e devolve
 * os valores já com o tipo certo.
 */
import { z } from 'zod';

import { isCurrencyCode } from '@/domain/money';

export const workspaceTypes = ['family', 'personal', 'shared'] as const;
export type WorkspaceType = (typeof workspaceTypes)[number];

/** Lista curta de fusos (IANA). Datas de negócio usam o fuso do ambiente (spec seção 4). */
export const workspaceTimezones = [
  'America/Sao_Paulo',
  'America/Manaus',
  'America/Fortaleza',
  'America/Rio_Branco',
  'America/Noronha',
  'Europe/Lisbon',
  'America/New_York',
] as const;
export type WorkspaceTimezone = (typeof workspaceTimezones)[number];

export const workspaceNameLimits = { min: 2, max: 60 } as const;

export const newWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(workspaceNameLimits.min, `Informe um nome com pelo menos ${workspaceNameLimits.min} caracteres.`)
    .max(workspaceNameLimits.max, `Use no máximo ${workspaceNameLimits.max} caracteres.`),
  type: z.string().pipe(z.enum(workspaceTypes, { error: 'Escolha o tipo do ambiente.' })),
  currency: z.string().refine(isCurrencyCode, 'Escolha a moeda do ambiente.'),
  timezone: z.string().pipe(z.enum(workspaceTimezones, { error: 'Escolha o fuso horário.' })),
});

/** O que o formulário envia (texto, antes da validação). */
export type NewWorkspaceInput = z.input<typeof newWorkspaceSchema>;
export type NewWorkspace = z.output<typeof newWorkspaceSchema>;

/** Valores iniciais: moeda e fuso já sugeridos (BRL · America/Sao_Paulo, como no protótipo). */
export const newWorkspaceInitialValues: NewWorkspaceInput = {
  name: '',
  type: '',
  currency: 'BRL',
  timezone: 'America/Sao_Paulo',
};
