### Drizzle no backend, exclusão lógica e auditoria: decisões D33 a D35 (28/12/2026)

- Especificação 1.3.0 e roadmap 1.3.0 com três decisões novas. Só documentação: a implementação começa nos cards mette-money-api#73 e mette-money-api#74.
- D33: todo acesso a dados passa pelo backend (app -> backend Node -> Drizzle -> PostgreSQL). O app usa o Supabase só para o login. Substitui a leitura direta com RLS.
- D34: tabelas em TypeScript, migrations geradas pelo Drizzle Kit e operações financeiras críticas em transações do Drizzle. Substitui a regra de RPC.
- D35: nada é apagado de verdade; toda linha tem autor e toda alteração fica em `audit_logs`.
- Nova ordem da Etapa 02 na API: #73, #74, #5 e os demais como antes.
- Roteiro do revisor de PR atualizado, com os códigos existentes mantidos.
