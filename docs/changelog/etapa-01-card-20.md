### Etapa 01 — Aceite da interface base (23/12/2026)

- Aceite conferido em 320, 768, 1024 e 1280px; resultado em `docs/ACEITE_ETAPA_01.md`. Interface testada pelo responsável no celular e na web em 25/12/2026, sem problemas.
- A página agora se declara em português (`src/app/+html.tsx`), para o leitor de tela pronunciar certo.
- Telas de acesso, ambientes e `/componentes` têm título na aba do navegador e região principal; ambiente indisponível ganhou título.
- Endereço inexistente mostra "Página não encontrada" em português, e `/_sitemap` não lista mais as rotas do app.
- Links das telas de acesso com o contorno de foco dos botões e área de toque de pelo menos 44x44px.
- Novo teste `e2e/aceite-etapa-01.spec.ts` confere esses pontos nas rotas, em três larguras.
