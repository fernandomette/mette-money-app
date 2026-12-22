/**
 * Validação (Zod) dos vínculos de ambiente que vêm da API (card #18).
 *
 * Regra do AGENTS.md: toda resposta da API passa por aqui antes de chegar à tela. O formato "cru"
 * segue os nomes do banco (snake_case, spec seção 7) e é convertido para o tipo do domínio
 * (`@/domain/workspace`). As fixtures usam o mesmo caminho, para o teste exercitar a validação de
 * verdade. O formulário "Novo ambiente" tem schema próprio em `novo-ambiente.ts` (card #15).
 */
import { z } from 'zod';

import { isCurrencyCode } from '@/domain/money';
import type { WorkspaceMembership } from '@/domain/workspace';

import { workspaceTypes } from './novo-ambiente';

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const accessStatus = z.enum(['ativo', 'inativo']);

export const workspaceRowSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.enum(workspaceTypes),
  base_currency: z.string().refine(isCurrencyCode),
  timezone: z.string().refine(isTimeZone),
  status: accessStatus,
});

export const membershipRowSchema = z
  .object({
    role: z.enum(['proprietario', 'admin', 'membro']),
    status: accessStatus,
    workspace: workspaceRowSchema,
  })
  .transform(
    (row): WorkspaceMembership => ({
      workspaceId: row.workspace.id,
      workspaceName: row.workspace.name,
      role: row.role,
      status: row.status,
      workspaceStatus: row.workspace.status,
    }),
  );

export const membershipListSchema = z.array(membershipRowSchema);

export type WorkspaceRow = z.input<typeof workspaceRowSchema>;
export type MembershipRow = z.input<typeof membershipRowSchema>;
