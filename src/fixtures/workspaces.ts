/**
 * DADOS FICTÍCIOS — Etapa 01 (card #15). Nenhum nome, id ou vínculo aqui é real.
 * Servem só para navegar e testar as telas de ambientes sem backend.
 * Saem dos fluxos protegidos na Etapa 02, quando os vínculos vierem da API.
 *
 * O cenário é escolhido pela URL: `/workspaces?scenario=none`. Sem `scenario` (ou com um
 * valor desconhecido), vale `several`.
 */
import type { AccessStatus, WorkspaceMembership } from '@/domain/workspace';

export type WorkspaceScenario = {
  /** Status global do usuário fictício. */
  userStatus: AccessStatus;
  memberships: WorkspaceMembership[];
  /** Autorização de criação de ambiente (`workspace_creation_grants`). */
  canCreate: boolean;
};

export const workspaceScenarioNames = [
  'several',
  'one',
  'none',
  'none-authorized',
  'blocked',
  'inactive-user',
] as const;

export type WorkspaceScenarioName = (typeof workspaceScenarioNames)[number];

export const defaultWorkspaceScenario: WorkspaceScenarioName = 'several';

const family: WorkspaceMembership = {
  workspaceId: 'fixture-family',
  workspaceName: 'Financeiro familiar',
  role: 'owner',
  status: 'active',
  workspaceStatus: 'active',
};

const beach: WorkspaceMembership = {
  workspaceId: 'fixture-beach-house',
  workspaceName: 'Casa de praia',
  role: 'admin',
  status: 'active',
  workspaceStatus: 'active',
};

const other: WorkspaceMembership = {
  workspaceId: 'fixture-other',
  workspaceName: 'Outro ambiente',
  role: 'member',
  status: 'active',
  workspaceStatus: 'active',
};

/** Vínculo inativado: existe, mas não aparece na lista (só vínculos permitidos). */
const old: WorkspaceMembership = {
  workspaceId: 'fixture-old',
  workspaceName: 'Ambiente antigo',
  role: 'member',
  status: 'inactive',
  workspaceStatus: 'active',
};

/** Ambiente inativado pela administração: bloqueia todos os membros dele. */
const closed: WorkspaceMembership = {
  workspaceId: 'fixture-closed',
  workspaceName: 'Ambiente encerrado',
  role: 'owner',
  status: 'active',
  workspaceStatus: 'inactive',
};

export const workspaceScenarios: Record<WorkspaceScenarioName, WorkspaceScenario> = {
  several: { userStatus: 'active', memberships: [family, beach, other, old], canCreate: true },
  one: { userStatus: 'active', memberships: [family], canCreate: false },
  none: { userStatus: 'active', memberships: [], canCreate: false },
  'none-authorized': { userStatus: 'active', memberships: [], canCreate: true },
  blocked: { userStatus: 'active', memberships: [closed], canCreate: false },
  'inactive-user': { userStatus: 'inactive', memberships: [family, beach], canCreate: false },
};

export function isWorkspaceScenarioName(value: unknown): value is WorkspaceScenarioName {
  return typeof value === 'string' && (workspaceScenarioNames as readonly string[]).includes(value);
}

/** Nome do cenário a partir do parâmetro da URL (que pode vir ausente, repetido ou inválido). */
export function resolveWorkspaceScenarioName(param: string | string[] | undefined): WorkspaceScenarioName {
  const value = Array.isArray(param) ? param[0] : param;
  return isWorkspaceScenarioName(value) ? value : defaultWorkspaceScenario;
}
