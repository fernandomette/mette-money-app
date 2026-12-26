### Etapa 01 — Remoção do template do Expo (22/12/2026)

- Saíram as telas de exemplo do Expo ("Welcome to Expo" e "Explore"), a barra de abas delas, os componentes, estilos e imagens que só elas usavam, o adaptador temporário `src/constants/theme.ts` e o script `reset-project`.
- `/` agora leva a `/login`.
- Escolher um ambiente em `/workspaces` abre o Início dele (`/w/:id/home`), no lugar da antiga tela do template. Ambiente da lista sem dados de exemplo mostra um aviso com o botão "Escolher outro ambiente"; o mesmo botão entrou em "Ambiente não encontrado".
- A vitrine `/componentes` virou rota escondida (nenhum menu aponta para ela) e lê contas e despesas de `src/fixtures`.
- A tela de abertura no celular passa a ser escondida pelo próprio Expo Router; a animação com o logo do Expo saiu.
- Corrigido o tipo dos endereços de Configurações (card #17): depois de `npm run web`, o `typecheck` falhava e o push era recusado.
