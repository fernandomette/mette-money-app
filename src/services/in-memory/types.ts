/**
 * Formato dos dados FICTÍCIOS que alimentam os adaptadores de fixtures (card #18).
 *
 * As tabelas imitam o banco (spec seção 7) em snake_case, para que as respostas passem pelo mesmo
 * Zod que vai validar a API real.
 */
import type { AccessStatus, WorkspaceRole } from '@/domain/workspace';
import type { WorkspaceRow } from '@/schemas/workspace';

export type FixtureUser = {
  readonly id: string;
  /** Sempre em @exemplo.com (domínio reservado para exemplos). */
  readonly email: string;
  readonly displayName: string;
  readonly status: AccessStatus;
  readonly deviceVerified: boolean;
  /** Tem autorização para criar ambiente (tabela `workspace_creation_grants`). */
  readonly canCreateWorkspace: boolean;
};

export type FixtureWorkspaceRow = WorkspaceRow;

export type FixtureMembershipRow = {
  readonly user_id: string;
  readonly workspace_id: string;
  readonly role: WorkspaceRole;
  readonly status: AccessStatus;
};

export type FixtureData = {
  readonly users: readonly FixtureUser[];
  readonly workspaces: readonly FixtureWorkspaceRow[];
  readonly memberships: readonly FixtureMembershipRow[];
};
