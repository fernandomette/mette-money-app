/**
 * Seções da tela de Configurações (card #17, spec seção 10.5) — fonte única para a lista,
 * os placeholders e os testes. Regra pura: sem React, fácil de testar.
 *
 * As rotas seguem a spec seção 11. "Dispositivos e segurança" é do usuário (vale para todos
 * os ambientes), por isso fica fora de `/w/:id`.
 */

export type SettingsSectionId =
  | 'members'
  | 'categories'
  | 'security'
  | 'alerts'
  | 'backups'
  | 'reports';

export type SettingsSection = {
  id: SettingsSectionId;
  /** Texto da linha na lista e título do placeholder. */
  title: string;
  /** Linha de apoio na lista: o que a pessoa encontra na seção. */
  detail: string;
  /** Etapa do roadmap em que a tela de verdade chega. */
  stage: string;
  /** O que a seção terá (spec seções 10.5 e 11), mostrado no placeholder. */
  plannedContent: readonly string[];
};

export const settingsSections: readonly SettingsSection[] = [
  {
    id: 'members',
    title: 'Ambiente e membros',
    detail: 'Dados do ambiente, membros e convites',
    stage: 'Etapa 02',
    plannedContent: ['Nome, moeda e fuso do ambiente', 'Membros e papéis', 'Convites por e-mail'],
  },
  {
    id: 'categories',
    title: 'Categorias e recorrências',
    detail: 'Categorias de gastos e lançamentos que se repetem',
    stage: 'Etapas 03 e 04',
    plannedContent: ['Criar e editar categorias', 'Despesas e receitas recorrentes'],
  },
  {
    id: 'security',
    title: 'Dispositivos e segurança',
    detail: 'Dispositivos conectados, senha e eventos de segurança',
    stage: 'Etapa 02',
    plannedContent: [
      'Dispositivos autorizados e revogação',
      'Troca de senha',
      'Eventos de segurança da sua conta',
    ],
  },
  {
    id: 'alerts',
    title: 'Alertas e e-mail',
    detail: 'Quais avisos receber e por onde',
    stage: 'Etapa 07',
    plannedContent: [
      'Vencimentos, atrasos e faturas',
      'Saldo negativo e conciliação a revisar',
      'Canal de cada alerta: no app ou por e-mail',
    ],
  },
  {
    id: 'backups',
    title: 'Backup e recuperação',
    detail: 'Exportar e restaurar os dados do ambiente',
    stage: 'Etapa 08',
    plannedContent: [
      'Exportar o ambiente em Excel (arquivo não criptografado)',
      'Restaurar backup com prévia e revisão de conflitos',
    ],
  },
  {
    id: 'reports',
    title: 'Relatórios e histórico',
    detail: 'Relatórios por período e histórico de alterações',
    stage: 'Etapa 07',
    plannedContent: [
      'Visões por competência e por caixa',
      'Compromissos futuros e patrimônio',
      'Histórico de alterações do ambiente',
    ],
  },
];

/** Busca uma seção pelo id. Lança erro se não existir (erro de programação, não do usuário). */
export function getSettingsSection(id: SettingsSectionId): SettingsSection {
  const section = settingsSections.find((item) => item.id === id);
  if (!section) throw new Error(`Seção de configurações desconhecida: ${id}`);
  return section;
}

/**
 * Endereço da seção. As do ambiente levam o id do ambiente atual na URL.
 * `as const` mantém o formato da rota no tipo: o Expo Router confere se ela existe.
 */
export function settingsSectionHref(id: SettingsSectionId, workspaceId: string) {
  const w = `/w/${encodeURIComponent(workspaceId)}` as const;
  switch (id) {
    case 'members':
      return `${w}/settings/members` as const;
    case 'categories':
      return `${w}/settings/categories` as const;
    case 'alerts':
      return `${w}/settings/alerts` as const;
    case 'security':
      // Tela do usuário, fora do ambiente. O `workspace` na URL só serve para o "Voltar"
      // saber para qual lista de Configurações retornar quando a página é aberta direto.
      return `/settings/security?workspace=${encodeURIComponent(workspaceId)}` as const;
    case 'backups':
      return `${w}/backups` as const;
    case 'reports':
      return `${w}/reports` as const;
  }
}

/** Endereço da lista de Configurações do ambiente. */
export function settingsHref(workspaceId: string) {
  return `/w/${encodeURIComponent(workspaceId)}/settings` as const;
}

/** "Trocar ambiente" (card #15). `switch=1` mostra a lista mesmo para quem só tem um ambiente. */
export const switchWorkspaceHref = '/workspaces?switch=1';

/** Destino depois de "Sair" (tela do card #14). */
export const signedOutHref = '/login';
