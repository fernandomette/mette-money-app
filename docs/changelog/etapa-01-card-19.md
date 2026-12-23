### Etapa 01 — Fixtures fictícias conferidas por teste (22/12/2026)

- `src/fixtures/` fica com um só conjunto de contas, cartões, categorias e ambientes: o que as telas dos cards #15 e #16 já usam. As telas de acesso (#14) e os adaptadores em memória (#18) mantêm os próprios dados fictícios.
- `src/fixtures/fixtures.test.ts` passa a varrer tudo o que as fixtures exportam: e-mail só em `exemplo.com` e nenhum número longo (cartão, conta ou documento colado por engano). Confere também as categorias do formulário e a moeda de despesas, orçamentos e pendências.
- ESLint: `src/services` não pode importar `@/fixtures` (`src/domain` já não podia, card #18).
- A remoção do template do Expo, o restante do card #19, entrou pelo PR #72 (`etapa-01-card-19-limpeza.md`).
