# Aceite da Etapa 01 — Interface base (card #20)

> Conferido em 23/12/2026, no Windows, com o build web de produção (`expo export`) e só dados fictícios. Teste manual do responsável, no celular e na web, em 25/12/2026.
> Critério: `METTE_MONEY_IMPLEMENTATION_ROADMAP.mdx`, seção 3 (aceite).

## Resultado

| Critério do roadmap | Situação | Evidência |
|---|---|---|
| Navegação em larguras de celular e desktop | Cumprido no navegador | 73 endereços em 320, 768, 1024 e 1280px: sem rolagem lateral, menu inferior no celular e lateral a partir de 768px |
| Formulários acessíveis | Cumprido no navegador | Nome em todos os controles, erros em texto, foco visível, uso por teclado (testes E2E de acesso, ambientes e Lançar) |
| Typecheck e testes iniciais aprovados | Cumprido | `npm run check`: 297 testes unitários; `npm run test:e2e`: 330 cenários; 0 pulados |
| Nenhuma informação financeira real nas rotas fictícias | Cumprido | `npm run check:secrets` limpo; `src/fixtures/fixtures.test.ts`; selo "Dados fictícios" no cabeçalho |
| Teste manual da interface no celular e na web | Cumprido | Feito pelo responsável em 25/12/2026: sem problemas (ver abaixo) |
| Tag `local-01` | **Pendente** | Só depois do merge na `main`, com autorização do responsável |

## O que foi conferido

- **Rotas:** acesso, ambientes, as cinco abas com cada `?estado=` (carregando, vazio, erro, sem conexão, conflito, sem acesso), configurações e suas seções, `/componentes` e endereços inválidos.
- **Acessibilidade, em cada rota:** contraste de texto (4,5:1; 3:1 em texto grande), foco visível a cada Tab, nome dos controles, área de toque de 44px, um único `h1`, região principal, idioma e título da página.
- **Console:** sem erros nem avisos, fora o 404 esperado em endereço inexistente.
- **Tema escuro do sistema:** o app continua no tema claro, legível (o tema escuro não faz parte desta etapa).

## Defeitos encontrados e corrigidos neste card

1. A página se declarava em inglês (`lang="en"`): o leitor de tela lia português com pronúncia inglesa.
2. Telas de acesso, ambientes e `/componentes` sem título na aba do navegador e sem região principal.
3. Endereço inexistente abria uma página do Expo em inglês, cortada em 320px; `/_sitemap` listava todas as rotas.
4. "Ambiente não encontrado" e "sem dados de exemplo" não tinham título principal (`h1`).
5. Links das telas de acesso com contorno de foco fino; "Voltar" tinha 41px de largura.

`e2e/aceite-etapa-01.spec.ts` confere esses pontos nas rotas, em 320, 768 e 1024px, para não voltarem.

## Teste manual do responsável (25/12/2026)

- A interface foi testada no celular e na web e aprovada, sem problemas relatados. O teste cobre só a interface; as funcionalidades ainda podem mudar nas próximas etapas.
- A primeira versão é web. O suporte ao aplicativo de celular, que usa o mesmo código, continua no projeto.
- Não registrado neste teste: uso com leitor de tela (TalkBack ou VoiceOver). Conferir antes da publicação; não é exigido pelo card #20.

## Observações sem correção aqui

- Ícone, favicon e tela de abertura (fundo azul) ainda são os do modelo do Expo: dependem da identidade visual, ainda não aprovada.
- Em 320px, o nome do ambiente é cortado com reticências e o período ocupa duas linhas. Nada fica inacessível.
- `npx expo-doctor` avisa que 10 pacotes do Expo têm versão mais nova do mesmo SDK. Não bloqueia; atualizar em um PR próprio.
