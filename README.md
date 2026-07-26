# Sistema Cadastro ERP

MVP de ERP criado a partir do prototipo Python original. A versao atual possui backend Node.js, frontend web, banco SQLite, autenticacao, validacao de entrada e documentacao inicial.

## Visao Geral do Sistema

O sistema funciona como um ERP operacional basico para cadastro e venda. Ele permite autenticar um usuario administrativo, acompanhar indicadores no painel, cadastrar clientes, fornecedores e produtos, controlar estoque e emitir pedidos de venda com baixa automatica de quantidade.

O backend e responsavel por proteger as rotas, validar os dados recebidos, aplicar regras de negocio e gravar tudo no banco SQLite local. O frontend consome a API do backend e entrega uma interface web simples para uso diario, sem expor senhas, tokens ou dados privados no codigo fonte.

## Backend

O backend foi feito em Node.js puro, usando `node:http` para o servidor e `node:sqlite` para o banco. Ele sobe a API em `/api/*`, serve o frontend na mesma origem e aplica headers de seguranca em todas as respostas.

Principais responsabilidades:

- Autenticacao por email e senha, com senha armazenada em hash PBKDF2 + salt.
- Emissao de token assinado com HMAC e expiracao configuravel.
- Protecao das rotas de negocio com `Authorization: Bearer <token>`.
- Rate limit simples na rota de login.
- Validacao centralizada de payloads antes de gravar no banco.
- Queries parametrizadas para reduzir risco de SQL injection.
- Transacao ao criar pedido de venda, garantindo criacao do pedido, itens e baixa de estoque no mesmo fluxo.
- Criacao automatica do schema SQLite e do administrador inicial a partir das variaveis do `.env`.

As principais entidades do backend sao:

- `users`: usuarios do sistema, com nome, email, senha em hash, perfil, status e datas de criacao/atualizacao.
- `customers`: clientes, com codigo, razao social, nome fantasia, documento, contato, endereco, limite de credito e status.
- `suppliers`: fornecedores, com codigo, razao social, documento, contato, endereco, categoria fornecida e status.
- `products`: produtos, com SKU, nome, descricao, categoria, unidade, custo, preco de venda, estoque, estoque minimo e status.
- `sales_orders`: pedidos de venda, com numero, cliente, status, total, observacoes e datas.
- `sales_order_items`: itens do pedido, com produto, quantidade, preco unitario e total da linha.
- `audit_logs`: estrutura inicial para trilha de auditoria.

## Frontend

O frontend foi feito com HTML, CSS e JavaScript sem framework externo. A interface fica em `http://localhost:3000` depois que o servidor estiver iniciado.

Principais telas e funcoes:

- Login administrativo usando email e senha definidos no ambiente local.
- Painel com totais de clientes, fornecedores, produtos, pedidos, receita confirmada e alertas de estoque baixo.
- Cadastro, edicao, busca e exclusao de clientes.
- Cadastro, edicao, busca e exclusao de fornecedores.
- Cadastro, edicao, busca e exclusao de produtos e quantidades de estoque.
- Criacao de pedidos de venda escolhendo cliente, produtos e quantidades.
- Armazenamento temporario do token no navegador para manter a sessao durante o uso local.

Cuidados de seguranca no frontend:

- Os dados sao renderizados pela DOM API, evitando injecao direta de HTML.
- O token e enviado apenas no cabecalho `Authorization`.
- A aplicacao usa a mesma origem do backend, evitando configuracoes abertas de CORS.
- A Content Security Policy restringe scripts, estilos e conexoes a propria aplicacao.

## Campos Principais

Clientes:

- `code`: codigo unico do cliente.
- `legalName`: razao social.
- `tradeName`: nome fantasia.
- `document`: CPF/CNPJ ou identificador fiscal.
- `email`, `phone`, `address`, `city`, `state`: dados de contato e localizacao.
- `creditLimit`: limite de credito.
- `status`: `active` ou `inactive`.

Fornecedores:

- `code`: codigo unico do fornecedor.
- `legalName`: razao social.
- `document`: CPF/CNPJ ou identificador fiscal.
- `email`, `phone`, `address`, `city`, `state`: dados de contato e localizacao.
- `productCategory`: categoria fornecida.
- `status`: `active` ou `inactive`.

Produtos:

- `sku`: codigo unico do produto.
- `name`: nome do produto.
- `description`: descricao.
- `category`: categoria.
- `unit`: unidade de medida.
- `costPrice`: preco de custo.
- `salePrice`: preco de venda.
- `stockQuantity`: quantidade em estoque.
- `minStock`: estoque minimo para alerta.
- `status`: `active` ou `inactive`.

Pedidos:

- `customerId`: cliente do pedido.
- `notes`: observacoes.
- `items`: lista de produtos e quantidades.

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

Atalhos locais para teste:

- Abra `ABRIR_ERP.md` e use `Ctrl + clique` em "Abrir ERP Web".
- Abra `ABRIR_ERP.html` ou `ABRIR_ERP.url` na raiz do projeto.
- Pelo terminal, use `npm run open`.
- Pelo VS Code, use `Terminal > Run Task... > ERP: abrir no navegador`.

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
