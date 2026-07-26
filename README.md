# Sistema Cadastro ERP

MVP de ERP criado a partir do prototipo Python original. A versao atual possui backend Node.js, frontend web, banco SQLite, autenticacao, validacao de entrada e documentacao inicial.

## Estrutura

```text
backend/
  src/
    config/          Configuracao de ambiente e banco
    controllers/     Entrada HTTP e respostas
    middleware/      Autenticacao e protecoes de rota
    repositories/    Acesso ao banco
    routes/          Registro das rotas da API
    services/        Regras de negocio
    utils/           Validacao, seguranca e HTTP
database/
  schema.sql         Modelo relacional do ERP
docs/
  API.md             Referencia dos endpoints
frontend/
  index.html         Interface web
  assets/            CSS e JavaScript do frontend
legacy/
  python-cli/        Prototipo Python original preservado
```

## Requisitos

- Node.js 24 ou superior
- npm 11 ou superior

Nao ha dependencias externas obrigatorias. O banco usa `node:sqlite`, modulo nativo do Node 24.

## Configuracao

O arquivo `.env` contem as variaveis locais:

```env
NODE_ENV=development
PORT=3000
DATABASE_FILE=data/erp.sqlite
TOKEN_SECRET=replace_with_a_random_secret_generated_for_each_environment
TOKEN_TTL_SECONDS=28800
ADMIN_NAME=Administrador
ADMIN_EMAIL=admin@example.invalid
ADMIN_PASSWORD=replace_with_a_strong_private_password
```

Em ambiente real, troque `TOKEN_SECRET`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` antes de iniciar o sistema.

## Execucao

```bash
npm start
```

Acesse:

```text
http://localhost:3000
```

Usuario inicial de desenvolvimento:

```text
Email: valor definido em ADMIN_EMAIL
Senha: valor definido em ADMIN_PASSWORD
```

## Scripts MySQL/phpMyAdmin

O backend atual usa SQLite por padrao, mas tambem deixei scripts MySQL para o banco `sistema_cadastro`:

- `database/mysql_criar_tabelas_erp.sql`: cria as tabelas ERP no MySQL.
- `database/mysql_consultar_todas_tabelas.sql`: consulta as tabelas ERP e a visao consolidada de pedidos.

Scripts com dados reais, seeds locais, dumps e backups devem ficar em `database/local/`, pasta ignorada pelo Git.

## Modulos Disponiveis

- Painel com indicadores operacionais
- Clientes
- Fornecedores
- Produtos e estoque
- Pedidos de venda com baixa de estoque

## Seguranca Implementada

- Credenciais fora do codigo fonte, via `.env`
- Senhas armazenadas com PBKDF2 + salt
- Token assinado com HMAC e expiracao
- Rotas de negocio protegidas por autenticacao
- Rate limit simples no login
- Validacao centralizada de payloads
- Queries parametrizadas no banco
- Headers HTTP de seguranca
- CSP restringindo scripts, estilos e conexoes a mesma origem
- Frontend renderizando dados via DOM API, evitando HTML injetado

## Proximos Passos Recomendados

- Criar perfis de permissao por modulo
- Adicionar contas a pagar/receber e fiscal
- Implementar testes automatizados
- Criar trilha de auditoria completa para alteracoes
- Migrar autenticacao para refresh tokens ou sessao server-side se houver multiusuario real
