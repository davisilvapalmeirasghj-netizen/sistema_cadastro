# Seguranca

## Riscos Removidos do Prototipo

- Credenciais MySQL deixaram de ficar presas no codigo.
- Entrada direta sem validacao foi substituida por validadores por entidade.
- Queries do banco usam parametros.
- Rotas de negocio exigem autenticacao.
- Senha do administrador inicial e segredo do token ficam em variaveis de ambiente.
- O frontend nao usa `innerHTML` para renderizar dados de usuarios ou registros.

## Cuidados Antes de Producao

- Trocar `TOKEN_SECRET` e `ADMIN_PASSWORD`.
- Remover o usuario de desenvolvimento ou alterar sua senha no primeiro acesso.
- Servir a aplicacao atras de HTTPS.
- Criar politicas de permissao por perfil.
- Registrar auditoria em todos os eventos de escrita.
- Adicionar backup automatizado do arquivo SQLite ou migrar para PostgreSQL/MySQL em ambiente multiusuario.

## Repositorio Publico

- Nunca commitar `.env`, bancos locais, dumps, backups ou scripts com dados reais.
- Manter credenciais apenas em variaveis de ambiente do servidor.
- Usar `.env.example` somente com placeholders.
- Guardar seeds privados em `database/local/`, que e ignorado pelo Git.
- Rodar `npm run security:scan` antes de criar commit ou push.
