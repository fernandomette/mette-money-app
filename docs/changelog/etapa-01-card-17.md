### Etapa 01 — Tela de configurações (22/12/2026)

- Tela de Configurações (spec seção 10.5) em `/w/:id/settings`, em `src/features/settings/`. Cada linha é um botão com "›", que abre com toque, Enter ou Espaço: Ambiente e membros, Categorias e recorrências, Dispositivos e segurança, Alertas e e-mail, Backup e recuperação, Relatórios e histórico. Na seção "Sessão": Trocar ambiente e Sair.
- Link "Configurações" no cabeçalho do ambiente (`src/components/shell/settings-link.tsx`): texto no tablet e desktop, símbolo no celular, sempre com nome para o leitor de tela.
- Rotas das seções (spec seção 11): `/w/:id/settings/members`, `/w/:id/settings/categories`, `/w/:id/settings/alerts`, `/w/:id/backups`, `/w/:id/reports` e `/settings/security` (da conta do usuário, em tela cheia; `?ambiente=` só diz para onde voltar).
- Cada seção é um placeholder identificado: título, aviso "Em construção" com a etapa em que chega, o que ela vai ter e o botão de volta. Sem nenhum dado financeiro.
- "Trocar ambiente" abre `/workspaces?trocar=1`. "Sair" pede confirmação ("Sair do Mette Money?") e leva a `/login`; ainda não há sessão real para encerrar.
- Configurações e suas seções ficam numa pilha própria (grupo de rotas `(settings)`, que não aparece na URL): o Voltar do navegador sai da seção para a lista. `hiddenRoutes`, em `src/components/shell/nav-items.ts`, registra na casca o que não é aba; sem isso, as abas do expo-router redirecionam para o Início.
- Testes: `sections.test.ts`, `settings-screen.test.tsx` e `e2e/configuracoes.spec.ts` (celular, desktop e 320px: cada seção pela lista e pelo endereço direto, teclado, foco, Voltar do navegador, trocar ambiente e sair).
