### Companhias, perfis e login: decisões D36 e D37 (28/12/2026)

- Especificação e roadmap 1.4.0. Só documentação: a implementação começa no card mette-money-api#79.
- D36: usuário -> várias companhias -> vários ambientes. O papel (administrador ou membro) passa a ser da companhia, e o de proprietário do ambiente deixa de existir. O Master gerencia companhias, usuários e ambientes sem ver dados financeiros.
- D37: aparelho registrado sem prazo, login de 30 dias e código por e-mail só para trocar a senha, registrar aparelho, remover aparelho e restaurar backup. Restaurar backup pede também a senha.
- D02, D03 e D29 ajustadas, tabela de permissões refeita e testes T33 a T36 incluídos no gate da Etapa 02.
- Companhia sem administrador: os membros continuam usando os ambientes. Ambiente desativado pelo Master só volta pelo Master.
- Em aberto: exclusão ou transferência de ambiente.
- Situação dos cards #73, #74 e #5 da API atualizada para "na homolog".
