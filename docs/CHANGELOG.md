# Changelog

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

O que ainda não foi lançado fica em [`docs/changelog/`](changelog/README.md), um arquivo por card. `npm run changelog:release` junta tudo aqui.

## [Release 30/12/2026] (homolog -> main)

### Companhias, perfis e login: decisões D36 e D37 (28/12/2026)

- Especificação e roadmap 1.4.0. Só documentação: a implementação começa no card mette-money-api#79.
- D36: usuário -> várias companhias -> vários ambientes. O papel (administrador ou membro) passa a ser da companhia, e o de proprietário do ambiente deixa de existir. O Master gerencia companhias, usuários e ambientes sem ver dados financeiros.
- D37: aparelho registrado sem prazo, login de 30 dias e código por e-mail só para trocar a senha, registrar aparelho, remover aparelho e restaurar backup. Restaurar backup pede também a senha.
- D02, D03 e D29 ajustadas, tabela de permissões refeita e testes T33 a T36 incluídos no gate da Etapa 02.
- Companhia sem administrador: os membros continuam usando os ambientes. Ambiente desativado pelo Master só volta pelo Master.
- Em aberto: exclusão ou transferência de ambiente.
- Situação dos cards #73, #74 e #5 da API atualizada para "na homolog".

### Drizzle no backend, exclusão lógica e auditoria: decisões D33 a D35 (28/12/2026)

- Especificação 1.3.0 e roadmap 1.3.0 com três decisões novas. Só documentação: a implementação começa nos cards mette-money-api#73 e mette-money-api#74.
- D33: todo acesso a dados passa pelo backend (app -> backend Node -> Drizzle -> PostgreSQL). O app usa o Supabase só para o login. Substitui a leitura direta com RLS.
- D34: tabelas em TypeScript, migrations geradas pelo Drizzle Kit e operações financeiras críticas em transações do Drizzle. Substitui a regra de RPC.
- D35: nada é apagado de verdade; toda linha tem autor e toda alteração fica em `audit_logs`.
- Nova ordem da Etapa 02 na API: #73, #74, #5 e os demais como antes.
- Roteiro do revisor de PR atualizado, com os códigos existentes mantidos.

### Nomes do código em inglês (29/12/2026)

- Regra nova no `CLAUDE.md`: todo nome criado no código é em inglês. Textos da tela, comentários e documentação continuam em português.
- O guia de revisão de PR passa a conferir essa regra (E6.02).

### Nomes do código em inglês (29/12/2026)

- Arquivos, pastas, componentes, funções, variáveis, tipos, campos, valores fixos, `testID` e parâmetros de URL passaram para inglês. Só os nomes mudaram: nenhuma tela, texto, regra ou comportamento.
- Textos da tela, mensagens de erro, comentários, descrições de teste e documentação continuam em português.
- Pastas: `features/acesso` virou `features/auth` e `features/ambientes` virou `features/workspaces`. A vitrine `/componentes` virou `/components`.
- Parâmetros usados para revisar as telas: `?estado=` virou `?state=`, `?cenario=` virou `?scenario=`, `?motivo=` virou `?reason=`, `?trocar=` virou `?switch=` e `?ambiente=` virou `?workspace=`. Os valores também: por exemplo, `?state=expired`.
- Dados fictícios: os ids começam com `fixture-` em vez de `ficticio-`.
- Especificação e roadmap acompanham o banco novo da API: a marca do Master é `is_master`, o papel de administrador da companhia é `company_admin` e as situações são `active` e `inactive`.

### Perfis de usuário (30/12/2026)

- `AGENTS.md` ganha a tabela com os três perfis e o que cada um pode: Super Admin Master, administrador da companhia e membro. A mesma tabela está no repositório da API.

### PRs do Dependabot (29/12/2026)

- O check "Título no padrão" aceita `chore(deps): <título>` e `chore(deps-dev): <título>`, o formato que o Dependabot usa.
- A revisão automática passa a rodar também nos PRs do Dependabot. Ela não instala nem executa o pacote novo: lê a mudança, o `npm audit` e o resultado do CI.
- Exige o secret `CLAUDE_CODE_OAUTH_TOKEN` cadastrado também na área "Dependabot" dos secrets do repositório.

### Regras no código e CLAUDE.md (29/12/2026)

- `CLAUDE.md` novo, com o jeito de trabalhar e as decisões do responsável. Ele importa o `AGENTS.md`.
- Especificação 1.5.0, com a decisão D38: as regras ficam no código do backend, e o banco guarda só dados e estrutura. Substitui parte de D33, D34 e D35, sem mudar regra financeira.
- Roadmap, plano de execução e roteiro do revisor ajustados.

## [Release 25/12/2026] (homolog -> main)

### Etapa 01 - Aceite da interface base (23/12/2026)

- Aceite conferido em 320, 768, 1024 e 1280px; resultado em `docs/ACEITE_ETAPA_01.md`. Interface testada pelo responsável no celular e na web em 25/12/2026, sem problemas.
- A página agora se declara em português (`src/app/+html.tsx`), para o leitor de tela pronunciar certo.
- Telas de acesso, ambientes e `/componentes` têm título na aba do navegador e região principal; ambiente indisponível ganhou título.
- Endereço inexistente mostra "Página não encontrada" em português, e `/_sitemap` não lista mais as rotas do app.
- Links das telas de acesso com o contorno de foco dos botões e área de toque de pelo menos 44x44px.
- Novo teste `e2e/aceite-etapa-01.spec.ts` confere esses pontos nas rotas, em três larguras.

## [Release 23/12/2026] (homolog -> main)

### Changelog por card (19/12/2026)

- Cada PR passa a criar o próprio arquivo em `docs/changelog/`, em vez de editar o `docs/CHANGELOG.md`: PRs em paralelo deixam de entrar em conflito por causa do changelog.
- `npm run changelog:release` junta os arquivos numa seção nova do `CHANGELOG.md` antes do PR `Homolog -> Main`; `npm run check:changelog` confere o formato.
- Check "Changelog do card" no GitHub: vermelho se faltar o arquivo do card ou se o PR editar o `CHANGELOG.md`.
- Histórico corrigido: entradas já lançadas saíram de "Não lançado" e foram para as releases dos PRs #49, #56 e #64.

### Etapa 01 — Estados de tela nas abas do ambiente (22/12/2026)

- Início, Mensal, Lançar, Cartões e Contas passam a mostrar os estados padronizados do card #13 (carregando, vazio, erro, sem conexão, conflito e sem acesso) no lugar dos dados, mantendo o título e o menu. O componente comum é `src/features/workspace-screen`.
- Cada tela tem o próprio texto de "vazio", usado quando não há registros. "Tentar de novo" devolve o foco ao título.
- Os dados desta etapa são fictícios e nunca falham, então cada estado abre pela URL para revisão: `?estado=carregando|vazio|erro|sem-conexao|conflito|sem-acesso`. A troca pelo resultado real da API está marcada com `TODO(#25)`.

### Etapa 01 — Telas de acesso: login, recuperação, convite e verificação (15/12/2026)

- Rotas reorganizadas em grupos (mesmo commit do card #15): a raiz `src/app/_layout.tsx` virou um `Stack` e as telas com barra de abas foram para `src/app/(tabs)/`. As URLs não mudam. Assim, rotas fora das abas não são mais redirecionadas para `/`.
- Grupo novo `src/app/(acesso)/`: `/login`, `/recover`, `/invite` e `/verify`, em tela cheia, sem barra de abas e sem nenhum dado financeiro (spec seções 3, 10.1 e 11). As telas ficam em `src/features/acesso/` e a moldura comum (`TelaAcesso`) traz o título como `h1`. Os links de texto usam o `Link` do Expo Router (na web viram `<a>` e abrem com Enter) e têm 44px de altura.
- Estados, todos só visuais e com dados fictícios (`src/features/acesso/dados-ficticios.ts`):
  - **login**: usuário inativo (`inativo@exemplo.com`), e-mail ou senha incorretos (`invalido@exemplo.com`, sem dizer qual dos dois está errado), sessão expirada e senha redefinida.
  - **recover**: pedido de link com resposta neutra (não revela se o e-mail tem conta), senha nova, link expirado e link inválido.
  - **invite**: convite válido com senha e confirmação, convite expirado e convite inválido.
  - **verify** ("Novo dispositivo"): código incorreto (`000000`), código expirado (`111111`) e reenvio, que mostra uma confirmação e deixa o botão em espera por 30 s.
  - Cada estado também abre direto pela URL (`?estado=expirado`). Isso existe só na Etapa 01 para revisão e testes, e a URL não carrega token nenhum.
- Formulários validados com Zod (`src/features/acesso/schemas.ts`), via `useZodForm` e `FormErrorSummary`. O e-mail é normalizado para minúsculas. A senha nova tem no mínimo 8 caracteres e a confirmação precisa ser igual. O código tem 6 números (aceita espaço ao colar).
- Fluxo: login → verify → `/`. O card #15 troca esse destino para `/workspaces`.
- Testes: `src/features/acesso/schemas.test.ts` e `telas-acesso.test.tsx` (jsdom), com 33 testes; `e2e/acesso.spec.ts`, com 18 cenários em celular e desktop, sem teste pulado.

### Etapa 01 — Telas de ambientes e acesso inativo (15/12/2026)

- Grupo novo `src/app/(ambientes)/`, em tela cheia e sem barra de abas (spec seção 10.1):
  - `/workspaces` — "Escolher ambiente". Zero vínculos: "Aguardando convite", ou "Crie seu primeiro ambiente" se houver autorização de criação. Um vínculo: entrada direta (`?trocar=1` mostra a lista). Vários vínculos: sempre escolher. Só vínculos ativos aparecem; papel e status em texto.
  - `/workspaces/new` — "Novo ambiente": nome (2 a 60 caracteres), tipo (Familiar, Pessoal, Compartilhado), moeda (BRL sugerida) e fuso (America/Sao_Paulo sugerido), validados com Zod (`src/schemas/novo-ambiente.ts`). Sem autorização de criação, mostra "sem acesso" no lugar do formulário. Nada é gravado na Etapa 01.
  - `/inactive` — "Acesso inativo", com texto por motivo (`?motivo=usuario|vinculo|ambiente`), botão **Sair** (vai para `/login`) e "Escolher outro ambiente" quando só um vínculo ou ambiente está bloqueado.
- Regra pura `decideWorkspaceEntry` em `src/domain/workspace`: decide entre bloqueado, aguardar convite, entrar direto e escolher.
- Fixtures fictícias em `src/fixtures/workspaces.ts` (ids `ficticio-*`), escolhidas pela URL com `?cenario=varios|um|nenhum|nenhum-autorizado|bloqueado|usuario-inativo`.
- Testes: unitários da regra, das fixtures e do schema; `e2e/ambientes.spec.ts` com 19 cenários em celular e desktop (lista, teclado, entrada direta, zero vínculos, formulário, sem autorização, três motivos de bloqueio), sem teste pulado.
- Depois de validar o dispositivo, `/verify` (card #14) leva a `/workspaces` em vez de `/`.
- A autorização de criação e os vínculos vêm do cenário fictício da URL só na Etapa 01; a remoção está marcada no código com `TODO(#22)`.

### Etapa 01 — Navegação principal e telas das abas (15/12/2026)

- Rotas do ambiente (spec seção 11) em `src/app/w/[workspaceId]/`: `home` (Início), `monthly` (Mensal), `new` (Lançar), `cards` (Cartões) e `accounts` (Contas); `/w/:id` sozinho abre o Início. Id de ambiente desconhecido mostra "Ambiente não encontrado" (`ScreenState` sem acesso), sem menu e sem nenhum valor.
- Raiz (`src/app/_layout.tsx`) passa a ser uma pilha (`Stack`). As telas do template (`index`, `explore`, `componentes`) foram para o grupo `src/app/(tabs)/`, sem mudar as URLs, porque as abas do template redirecionavam para `/` qualquer rota não declarada. É a mesma troca feita pelos cards #14 e #15.
- Casca do app (`src/components/shell/`): abas "headless" do expo-router com menu próprio. Menu **inferior** abaixo de 768px e **lateral** a partir de 768px (200px no tablet, 240px no desktop).
  - Cada item é um link (`<a href>` na web) com `aria-current="page"`. A aba ativa também tem negrito, barra indicadora e fundo, não só a cor.
  - Ao trocar de aba, o foco vai para o título (h1) da tela nova e o título do navegador muda ("Cartões · Mette Money").
  - "Pular para o conteúdo" é o primeiro item do Tab na web.
  - A casca só é desenhada no navegador (`useIsClient`), para o HTML do servidor não divergir do layout pela largura da tela (erro de hidratação #418).
- O layout raiz usa o `useColorScheme` do projeto, que começa no tema claro como o HTML do servidor: acaba o aviso de hidratação para quem usa o sistema no tema escuro.
- Cabeçalho na faixa da marca com ambiente ativo, "Período: Dezembro 2026" e selo "Dados fictícios".
- Telas com o layout dos protótipos 10.2–10.4:
  - Início: saldo disponível, receitas, despesas pagas, faturas pendentes e saldo projetado, todos calculados em centavos por `dashboardSummary`.
  - Mensal: despesas com status em texto, orçamento livre, pendências anteriores e receitas.
  - Lançar: formulário com Zod e `parseMoney`, que avisa que nada foi gravado.
  - Cartões: grupos de faturamento que abrem e fecham (`aria-expanded`).
  - Contas: disponível e investimentos ocultos com botão mostrar/ocultar.
  - Ações de telas futuras mostram um aviso de "chega na Etapa X".
- Fixtures fictícias em `src/fixtures/` (ids `ficticio-*`, bancos "A/B/C" e "X/Y", dinheiro em `Money`). Os totais batem entre as abas: disponível R$ 8.450,00 e projetado R$ 6.620,00. O ambiente aberto (`active-workspace.ts`) é o `ficticio-familia`, o mesmo da tela de ambientes do card #15. Também entram `src/domain/period` (`formatPeriod`) e `src/hooks/use-breakpoint.ts`.
- Testes:
  - Vitest: item do menu, resumo do Início, período, selo de status e regras das fixtures.
  - E2E: `e2e/navegacao.spec.ts` substitui os testes do template. Cobre clique e teclado, foco no título, link de pular, botões entre abas, cartões, investimentos, formulário e ambiente inexistente, nos projetos desktop e celular e nas larguras 320, 768 e 1024px (posição do menu e sem rolagem lateral).
- `playwright.config.ts`: porta configurável por `E2E_PORT` (padrão 8091), para rodar E2E em duas worktrees ao mesmo tempo.

### Etapa 01 — Tela de configurações (22/12/2026)

- Tela de Configurações (spec seção 10.5) em `/w/:id/settings`, em `src/features/settings/`. Cada linha é um botão com "›", que abre com toque, Enter ou Espaço: Ambiente e membros, Categorias e recorrências, Dispositivos e segurança, Alertas e e-mail, Backup e recuperação, Relatórios e histórico. Na seção "Sessão": Trocar ambiente e Sair.
- Link "Configurações" no cabeçalho do ambiente (`src/components/shell/settings-link.tsx`): texto no tablet e desktop, símbolo no celular, sempre com nome para o leitor de tela.
- Rotas das seções (spec seção 11): `/w/:id/settings/members`, `/w/:id/settings/categories`, `/w/:id/settings/alerts`, `/w/:id/backups`, `/w/:id/reports` e `/settings/security` (da conta do usuário, em tela cheia; `?ambiente=` só diz para onde voltar).
- Cada seção é um placeholder identificado: título, aviso "Em construção" com a etapa em que chega, o que ela vai ter e o botão de volta. Sem nenhum dado financeiro.
- "Trocar ambiente" abre `/workspaces?trocar=1`. "Sair" pede confirmação ("Sair do Mette Money?") e leva a `/login`; ainda não há sessão real para encerrar.
- Configurações e suas seções ficam numa pilha própria (grupo de rotas `(settings)`, que não aparece na URL): o Voltar do navegador sai da seção para a lista. `hiddenRoutes`, em `src/components/shell/nav-items.ts`, registra na casca o que não é aba; sem isso, as abas do expo-router redirecionam para o Início.
- Testes: `sections.test.ts`, `settings-screen.test.tsx` e `e2e/configuracoes.spec.ts` (celular, desktop e 320px: cada seção pela lista e pelo endereço direto, teclado, foco, Voltar do navegador, trocar ambiente e sair).

### Etapa 01 — Adaptadores, TanStack Query e Zustand (15/12/2026)

- `src/domain/errors`: `AppError` com os tipos `unauthenticated`, `forbidden`, `not-found`, `conflict`, `validation`, `offline` e `unexpected`; conversão dos status HTTP da spec (seção 8); `isRetryable` (só falha passageira repete) e `screenKindForError`, que liga o erro ao `ScreenState` do card #13. Mensagens em português, sem detalhe interno.
- `src/domain/period`: o período do cabeçalho (card #16) ganhou a chave "2026-12" para URL e API (`toPeriodKey`, `parsePeriodKey`), próximo/anterior e `periodOf`, que acha o mês no fuso do ambiente.
- `src/schemas/workspace.ts`: Zod dos vínculos no formato do banco (snake_case) convertido para o domínio do card #15 (`@/domain/workspace`); o formulário usa o `novo-ambiente.ts` já existente.
- `src/services`: contratos `SessionAdapter` (a sessão não carrega token), `BackendAdapter` (`listWorkspaces`, `createWorkspace`), que as telas ainda não usam, e `FileAdapter` (download e escolha de arquivo na web; no nativo, "ainda não disponível"). Implementações com DADOS FICTÍCIOS em memória, que validam com o mesmo Zod da API e simulam atraso e falhas.
- Testes de contrato reutilizáveis (`src/services/contracts`): as fixtures passam hoje e a implementação Supabase vai passar pelos mesmos na Etapa 02, inclusive o isolamento entre ambientes.
- `src/services/supabase/client.ts`: cliente com URL e publishable key, sem sessão gravada no navegador e sem ler token da URL. Ainda não usado pelas telas (adaptadores Supabase na Etapa 02).
- `src/services/config.ts`: única leitura de `EXPO_PUBLIC_*`. Sem `.env` usa as fixtures; recusa a secret key e a service_role; exige https fora de 127.0.0.1/localhost. `.env.example` ganhou `EXPO_PUBLIC_BACKEND=fixtures`.
- TanStack Query: `createQueryClient` (repete só falha de rede, uma vez; escrita nunca repete), chaves por ambiente (`['workspace', id, ...]`), limpeza ao trocar de ambiente e ao sair, e os hooks `useSession`, `useWorkspaces`, `useCreateWorkspace`, `useSignOut` e `useSwitchWorkspace`. `AppProviders` envolve o app em `src/app/_layout.tsx`.
- Zustand (`src/state/ui-store.ts`): só estado de interface (ambiente escolhido, mês em foco, menu lateral), sem `persist`; `reset` ao sair.
- ESLint: `src/domain` não importa React, Expo, Supabase, TanStack, Zustand nem telas; `@supabase/*` só em `src/services/supabase/`; `EXPO_PUBLIC_*` só em `src/services/config.ts`.
- `check-secrets`: barra variáveis `EXPO_PUBLIC_*` com nome de chave secreta, service_role ou privada.
- README: tabela de camadas e as barreiras contra chave privilegiada no app.

### Etapa 01 — Remoção do template do Expo (22/12/2026)

- Saíram as telas de exemplo do Expo ("Welcome to Expo" e "Explore"), a barra de abas delas, os componentes, estilos e imagens que só elas usavam, o adaptador temporário `src/constants/theme.ts` e o script `reset-project`.
- `/` agora leva a `/login`.
- Escolher um ambiente em `/workspaces` abre o Início dele (`/w/:id/home`), no lugar da antiga tela do template. Ambiente da lista sem dados de exemplo mostra um aviso com o botão "Escolher outro ambiente"; o mesmo botão entrou em "Ambiente não encontrado".
- A vitrine `/componentes` virou rota escondida (nenhum menu aponta para ela) e lê contas e despesas de `src/fixtures`.
- A tela de abertura no celular passa a ser escondida pelo próprio Expo Router; a animação com o logo do Expo saiu.
- Corrigido o tipo dos endereços de Configurações (card #17): depois de `npm run web`, o `typecheck` falhava e o push era recusado.

### Etapa 01 — Fixtures fictícias conferidas por teste (22/12/2026)

- `src/fixtures/` fica com um só conjunto de contas, cartões, categorias e ambientes: o que as telas dos cards #15 e #16 já usam. As telas de acesso (#14) e os adaptadores em memória (#18) mantêm os próprios dados fictícios.
- `src/fixtures/fixtures.test.ts` passa a varrer tudo o que as fixtures exportam: e-mail só em `exemplo.com` e nenhum número longo (cartão, conta ou documento colado por engano). Confere também as categorias do formulário e a moeda de despesas, orçamentos e pendências.
- ESLint: `src/services` não pode importar `@/fixtures` (`src/domain` já não podia, card #18).
- A remoção do template do Expo, o restante do card #19, entrou pelo PR #72 (`etapa-01-card-19-limpeza.md`).

## [Release 15/12/2026] - PR #64 (homolog -> main)

### Etapa 01 — Estados de tela padronizados (14/12/2026)

- `src/components/ui/screen-state.tsx`: componente `ScreenState` com os sete estados da spec (seção 10): carregando, vazio, erro, sem conexão, conflito de versão, sem acesso e sucesso. Cada estado tem título e texto padrão em português (trocáveis por tela), símbolo decorativo além da cor e ações opcionais (principal e de apoio) com o `Button`. O título usa o `SectionHeader`.
- Leitor de tela: erro, sem conexão, conflito e sem acesso usam `role="alert"` (anúncio imediato); carregando, vazio e sucesso usam `role="status"` (anúncio educado); carregando marca `aria-busy`.
- `src/components/ui/screen-state-gate.tsx`: `ScreenStateGate` e a função pura `resolveScreenStatus` aplicam a regra "nunca exibir dados de ambiente anterior durante carregamento". O conteúdo só é montado quando os dados estão prontos e pertencem ao ambiente atual; senão aparece o estado (dados de outro ambiente viram "Carregando"). Prepara o teste T28.
- Testes de renderização (Vitest + Testing Library, jsdom) para cada estado, ações por clique e teclado e a troca de ambiente.
- Vitrine `/componentes`: seção "Estados de tela", com seletor de estado e de ambiente, só com dados fictícios. E2E (`e2e/estados-de-tela.spec.ts`, celular e desktop): cada estado com o papel certo, troca de ambiente sem dados antigos na tela e ação pelo teclado.

### Etapa 01 — Componentes de formulário, confirmação e alertas (14/12/2026)

- `src/components/ui/use-zod-form.ts`: hook `useZodForm(schema, valoresIniciais)`. Valida com Zod no envio (não a cada tecla) e, depois do primeiro envio, revalida a cada alteração para o erro sumir quando corrigido. Entrega os dados já convertidos pelo schema (ex.: "180,50" vira 18050 centavos). Um erro por campo; erro de `refine` sem campo vai para o resumo.
- `src/components/ui/form-error-summary.tsx`: resumo "Corrija N campos" com `role="alert"`, recriado a cada envio com erro para o leitor de tela anunciar de novo. Cada campo continua mostrando o próprio erro no `TextField` (`aria-invalid` + `aria-describedby`).
- `src/components/ui/confirm-dialog.tsx`: diálogo modal de confirmação para ações irreversíveis (`dialog` + `aria-modal`, nome = título, descrição = mensagem). Foco inicial em **Cancelar**, Tab preso no diálogo, Escape (web) e Voltar (Android) cancelam (exceto durante o carregamento), foco volta para quem abriu. Botão de confirmar em cor de perigo e com o verbo da ação; estado "carregando" bloqueia Cancelar.
- `src/components/ui/alert-banner.tsx`: alerta de informação, sucesso, aviso e erro. Tom sempre em texto ("Erro:", "Atenção:"...) e símbolo, além da cor e da faixa lateral; erro e aviso com `role="alert"`, informação e sucesso com `role="status"`; botão opcional "Fechar alerta: <título>" com 44px e foco visível.
- Vitrine `/componentes`: seções Alertas, Formulário com validação e Confirmação. O exemplo de formulário lê o valor com `parseMoney` (card #11) e guarda `Money` em centavos (`bigint`).
- Testes: `src/components/ui/forms.test.tsx` (24 testes de teclado e leitor de tela, jsdom) e `e2e/formularios.spec.ts` (resumo de erros, Escape devolvendo o foco e confirmação no navegador, em celular e desktop, sem teste pulado).

### Título das releases (15/12/2026)

- O check "Título no padrão" passa a aceitar `Homolog -> Main` (sem o prefixo `release:`) como título das releases.
- Padrão da descrição da release registrado no `AGENTS.md` e no README: um item por PR que entra (título, resumo e labels), e o PR leva as labels de todos esses PRs mais `Release`.

### Padrão de título dos PRs (14/12/2026)

- Novo workflow `.github/workflows/titulo-pr.yml` (check "Título no padrão"): confere se o título do PR segue `<tipo>: Etapa XX - Card #N / <título>`, `release: Homolog -> Main`, `sync: Main -> Homolog` ou `fix|test|refactor|chore|docs|ci: <título>` (trabalho sem card; `feat` sempre tem card).
- Padrão registrado no `AGENTS.md`, no modelo de PR e no README.

### Etapa 01 — Dinheiro em centavos e campo de moeda (14/12/2026)

- `src/domain/money`: tipo `Money` (`amount` em centavos como `bigint` + moeda obrigatória `BRL`, `USD` ou `EUR`). Funções `money`, `zero`, `fromMinorUnits`, `toMinorUnitsString`, `add`, `subtract`, `sum`, `negate`, `compare`, `equals`, `isZero`, `isNegative`, `parseMoney`, `formatMoney` e `formatAmount`.
- Moedas diferentes nunca se somam, subtraem ou comparam (`CurrencyMismatchError`). Faixa limitada a ±9.007.199.254.740.991 centavos (`MAX_AMOUNT`), o maior inteiro que o JSON transporta sem perder dígitos; fora dela, `MoneyRangeError` em vez de truncar.
- Leitura de texto no padrão brasileiro ("1.234,56", "R$ -0,05") com arredondamento determinístico: mais de duas casas vão para o centavo mais próximo, empate para longe do zero ("0,005" -> 1 centavo; "-0,005" -> -1). Formatação pt-BR feita só com inteiros e texto ("R$ 1.234,56", "-US$ 0,05"), igual ao `Intl` mas sem depender de suporte a `bigint` no celular.
- `CurrencyField` em `src/components/ui`: reutiliza o `TextField`; os dígitos entram pela direita (1 -> R$ 0,01) e viram centavos direto com `BigInt`, nunca `parseFloat`. Negativo opcional (`allowNegative`). Um `value` em moeda diferente da `currency` do campo é tratado como vazio, para não trocar a moeda sem aviso.
- ESLint barra `parseFloat`, `parseInt`, `Math.*`, `Number(...)`, `toFixed` e `toLocaleString` no módulo de dinheiro e no campo de moeda.
- Vitrine `/componentes`: seção "Dinheiro" com escolha de moeda e campo de valor (trocar a moeda limpa o valor). Testes unitários (arredondamento, negativos, limites, moedas diferentes, campo) e E2E `e2e/dinheiro.spec.ts`.

### Etapa 01 — Componentes base de interface (14/12/2026)

- `src/components/ui`: `Button` (primário, secundário, perigo; desabilitado e carregando), `TextField` (rótulo, dica e erro em texto ligado ao campo por `aria-describedby`), `Select` (opções como `radio`, escolhida marcada com ✓, espaço e Enter pelo teclado), `Panel`, `ListItem` (vira botão com `onPress` e anuncia nome, detalhe, status e valor), `SectionHeader` (título com nível) e `StatusBadge` (sempre com texto e símbolo, não só cor).
- Acessibilidade: alvos de toque >= 44px, contorno de foco de 2px na cor `focus` (`useFocusRing`), navegação por teclado e rótulos para leitor de tela.
- `useThemeColors()` em `src/theme`: ponto único para os componentes lerem as cores; quando o tema escuro entrar, só ele muda.
- Testes de renderização com Testing Library sobre react-native-web em jsdom (`// @vitest-environment jsdom`); o Vitest agora aceita `*.test.tsx`. Dependências de desenvolvimento: `jsdom`, `@testing-library/react`, `@testing-library/user-event` e `@testing-library/jest-dom`.
- Vitrine em `/componentes` (aba "Componentes" do template, sai no #19) e teste E2E dela em celular e desktop.
- `Select`: Esc fecha a lista e o foco volta ao botão (também depois de escolher); erro ligado ao botão por `aria-invalid` e `aria-describedby`. Regiões vivas do `TextField` e do `Select` ficam sempre montadas, para o leitor de tela anunciar o erro ao aparecer.
- Nenhum teste pulado: os testes de teclado passam a rodar também no celular, e o novo `npm run check:no-skip` (`scripts/check-no-skip.mjs`, no `npm run check` e no CI) falha se houver `.skip`, `.only`, `.todo` ou `fixme` em testes.

### Etapa 01 — Design tokens do tema (14/12/2026)

- `src/theme`: cores (`colors.ts`), tipografia (`typography.ts`, fonte do sistema por plataforma em `font-family*.ts`), espaçamento, raios, alvo de toque e breakpoints (`layout.ts`), cálculo de contraste WCAG (`contrast.ts`) e o objeto `theme` (`index.ts`).
- Paleta da spec com nomes semânticos (`action`, `error`, `warning`...). Neutros complementares propostos nesta implementação: `#4A5E58` (texto secundário), `#6B7F79` (borda de campo), `#E3ECE8`, `#EDF2EF` e `#C9D6D0` (superfícies e divisórias).
- Contraste WCAG AA comprovado em testes: texto >= 4,5 e bordas/foco >= 3 em todos os pares usados. O destaque `#34D399` dá 1,8 sobre o fundo claro (reprovado até para ícones), então só é usado sobre o verde escuro (7,6); um teste garante essa regra.
- Estrutura pronta para o tema escuro futuro (`themes.dark` entra em `colors.ts`); por enquanto o app usa só o claro.
- Nenhuma cor fixa fora de `src/theme`: o template passa a usar os tokens por meio de `src/constants/theme.ts` (adaptador temporário, removido no card #19), e a fonte web passa a ser a do sistema.

### Visualizador local dos documentos .mdx (14/12/2026)

- Novo script `npm run docs` (`scripts/docs-server.mjs`): servidor local, só em `127.0.0.1:8095`, que renderiza `METTE_MONEY_PROJECT_SPEC.mdx` e `METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx` com as maquetes (Screen, Panel, Stage...) e os diagramas mermaid. Relê o arquivo a cada acesso. Só abre arquivos `.mdx` da pasta `docs/`.
- Dependências de desenvolvimento: `@mdx-js/mdx`, `remark-gfm`, `remark-frontmatter` e `mermaid`. Ferramenta de desenvolvimento, não entra no build do app.

## [Release 14/12/2026] - PR #56 (homolog -> main)

### Etapa 01 — CI no GitHub Actions (14/12/2026)

- Workflow `.github/workflows/ci.yml`: em todo PR e push para `homolog` e `main`, sem secrets e com permissão só de leitura, roda dois checks em paralelo:
  - "Lint, tipos e testes": `npm ci`, verificador de segredos, `lint`, `typecheck` e testes unitários (Vitest).
  - "Testes E2E (Playwright)": gera o build web de produção (`expo export` + `expo serve`) e testa no Chromium, em celular (Pixel 7) e desktop. Relatório guardado como artifact quando falha.
- Playwright (`@playwright/test`, dev), `playwright.config.ts`, testes iniciais em `e2e/` (abrir sem erros, navegar por clique e por teclado) e script `npm run test:e2e`. Os testes do template serão substituídos no card da navegação principal (#16).
- Decisão: CI acrescentado ao roadmap (Etapa 01 no app; na Etapa 02, CI da API com Supabase local antes das migrations). Roda em máquina temporária do GitHub, só com dados fictícios; não conflita com a fase somente local.
- README: passo do CI no fluxo de Pull Request.
- Pendente (configuração da conta): marcar os dois checks como obrigatórios nos rulesets "Proteger homolog" e "Proteger main".

### Etapa 01 — TypeScript estrito, ESLint e scripts de qualidade (14/12/2026)

- `tsconfig.json`: `noUncheckedIndexedAccess` ativado (além de `strict`); acesso como `lista[i]` passa a ser tratado como possivelmente `undefined`.
- ESLint 9 com `eslint-config-expo` (dependências de desenvolvimento) e `eslint.config.js`; `npm run lint` roda sem perguntas.
- `src/expo-types.d.ts` versionado, para `npm run typecheck` funcionar num clone novo (o `expo-env.d.ts` só é gerado pelo `expo start` e fica fora do Git).
- Corrigidos o erro de tipo do template em `src/components/app-tabs.web.tsx` (o `ref` do slot continua repassado ao `Pressable`, com cast explícito) e o erro de lint em `src/hooks/use-color-scheme.web.ts` (agora com `useSyncExternalStore`).
- Novo script `npm run check` (lint + typecheck + testes). Hook `pre-push` passa a bloquear push com erro de tipo.

### Ajustes na revisão automática de PR (14/12/2026)

- Lint passa a rodar quando o repositório tem só um dos formatos de configuração do ESLint (antes era dado como "não rodou").
- Comentários comuns no PR não cancelam mais uma revisão em andamento; só um push novo cancela.
- Comentários da revisão citam sempre o ID exato do roteiro; o resumo das checagens aparece também no log.
- O revisor só comenta: edição, commit e push ficam bloqueados e a API do GitHub é usada só para leitura.

## [Release 14/12/2026] - PR #49 (homolog -> main)

### Revisão automática de PR (14/12/2026)

- Roteiro de revisão do tech lead em `docs/REVISOR_DE_PR.md`: etapas, IDs, tipo e severidade de cada verificação.
- Workflow `.github/workflows/revisao-pr.yml`: a cada PR aberto ou atualizado (e com `@claude revise`), roda as checagens automáticas e o Claude comenta nas linhas do código seguindo o roteiro. Não aprova nem faz merge.
- Requer o app Claude do GitHub instalado e o secret `CLAUDE_CODE_OAUTH_TOKEN`.

### Arquivo de configuração único (14/12/2026)

- `.env.local` substituído por um único `.env`, organizado por seções e criado a partir do `.env.example`. Mesmo padrão do `mette-money-api`.
- README, SECURITY.md, roadmap e plano atualizados.
- Branches mescladas passam a ser apagadas automaticamente nos dois repositórios (*Automatically delete head branches*); `main` e `homolog` são preservadas pelos rulesets.
- Label `Release` criada nos dois repositórios para os PRs `homolog -> main`.

## [Release 14/12/2026] - PR #44 (homolog -> main)

Primeiro release pelo fluxo `homolog -> main`. A branch `homolog` permaneceu após o merge, confirmando a proteção contra exclusão. Issues entregues: #6 e #7.

### Separação em dois repositórios e branch homolog (14/12/2026)

- Repositório renomeado de `mette-money` para `mette-money-app` (frontend e documentação). Banco, RLS, RPCs e backend movidos para o novo `mette-money-api`.
- Removidos deste repositório: `supabase/`, `netlify/functions/`, scripts `db:*` e o Supabase CLI. A API local passa a ser iniciada na pasta do `mette-money-api`.
- Branch permanente `homolog` criada a partir da `main` e protegida pelo ruleset "Proteger homolog". Fluxo: trabalho normal por PR para a `homolog`; urgente por PR para a `main` com sincronização; releases `homolog -> main`.
- Spec e roadmap 1.2.0: repositórios, regra de compatibilidade da API e validação das respostas com Zod (sem tipos gerados do banco no frontend).
- README, AGENTS.md, template de PR, `.env.example` e plano de execução atualizados.
- Segurança nos dois repositórios: secret scanning, push protection, alertas e correções do Dependabot e canal privado de vulnerabilidades.
- Alertas do Dependabot #1 e #2 (`minimatch`, dependência transitiva de `@expo/fingerprint`) dispensados como risco tolerável: ferramenta de build, sem entrada de usuário; reavaliar a cada atualização do Expo SDK.

### Etapa 00 — Fundação do ambiente local (07/12/2026)

- Projeto criado com `create-expo-app` (template default, Expo SDK 58, Expo Router em `src/app`).
- Dependências: `@supabase/supabase-js`, `@tanstack/react-query`, `zustand`, `zod`; dev: `supabase` (CLI 3.5.0), `vitest`.
- `npx supabase init` (config em `supabase/config.jsonc`).
- Estrutura de pastas conforme roadmap; `.gitignore` reforçado para dados e segredos; `.env.example` sem valores reais.
- Scripts `typecheck`, `test`, `web`, `db:start`, `db:stop`, `db:status`.
- Node fixado em 24 (`.nvmrc` e `engines`).
- Removido o `LICENSE` do template (copyright da Expo); licença do projeto ainda a definir (spec §13).

### Preparação para o GitHub (08/12/2026)

- README com instalação para Windows, Linux e macOS, rotina diária de commit/push e regras de segurança.
- `scripts/check-secrets.mjs` (`npm run check:secrets`): bloqueia `.env`, planilhas, dumps, chaves e padrões de tokens.
- Hook `.githooks/pre-commit` executa o verificador antes de cada commit (`git config core.hooksPath .githooks`).
- `.gitattributes`: finais de linha LF padronizados entre sistemas.
- Repositório definido como **público**: hook `.githooks/pre-push` (segredos + testes), `SECURITY.md` e checklist de publicação no README.
- Primeiro push para `github.com/fernandomette/mette-money` (público).

### Supabase local (08/12/2026)

- WSL2 e Docker Desktop instalados; `npx supabase start` executado com sucesso (12 imagens, PostgreSQL 17).
- `.env.local` criado com URL da API e publishable key locais (ignorado pelo Git).
- `analytics` desativado em `supabase/config.jsonc`: o coletor `vector` reiniciava em loop no Windows.

### Fluxo de Pull Request (14/12/2026)

- A partir de agora, toda mudança vai por branch + Pull Request para `main`, com revisão e merge feitos pelo responsável. Documentado no README e no AGENTS.md.

### Fechamento da Etapa 00 (14/12/2026) — tag `local-00`

- Supabase reiniciado sem analytics/vector: 10 contêineres saudáveis.
- Portas: o Docker Desktop para Windows **ignora** `"ip": "127.0.0.1"` do `daemon.json` (testado com contêiner de prova); o Supabase CLI não oferece bind explícito. Proteção efetiva verificada: Firewall do Windows ativo (perfil Público, entrada bloqueada por padrão) e nenhuma regra liberando Docker/portas 5432x. Recomendada regra explícita de bloqueio (README).
- Critérios de saída verificados: Expo Web (HTTP 200), Studio, Mailpit e Auth respondendo; sem vínculo com Supabase remoto ou Netlify; `check:secrets` e testes OK.

### Documentação — IA como fase futura (08/12/2026)

- Spec 1.1.0: seção 16 com capacidades A1–A6 (linguagem natural, comprovantes, sugestões, perguntas com RAG/pgvector, conciliação assistida, servidor MCP), regras propostas IA01–IA12 e testes TIA01–TIA10. D01–D32 inalteradas.
- Roadmap 1.1.0: etapa 11 (IA) após a publicação, com ordem interna e gate.
- Plano: etapa 11 e guia 6.8 (conta do provedor de LLM, com limite de gasto).
- Pendência conhecida: `npm run typecheck` falha em `src/components/app-tabs.web.tsx` (componente do template, substituído na etapa 01).
