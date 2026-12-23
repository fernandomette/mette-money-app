### Etapa 01 — Estados de tela nas abas do ambiente (22/12/2026)

- Início, Mensal, Lançar, Cartões e Contas passam a mostrar os estados padronizados do card #13 (carregando, vazio, erro, sem conexão, conflito e sem acesso) no lugar dos dados, mantendo o título e o menu. O componente comum é `src/features/workspace-screen`.
- Cada tela tem o próprio texto de "vazio", usado quando não há registros. "Tentar de novo" devolve o foco ao título.
- Os dados desta etapa são fictícios e nunca falham, então cada estado abre pela URL para revisão: `?estado=carregando|vazio|erro|sem-conexao|conflito|sem-acesso`. A troca pelo resultado real da API está marcada com `TODO(#25)`.
