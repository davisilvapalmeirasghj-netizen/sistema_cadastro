# API ERP

Base URL local:

```text
http://localhost:3000/api
```

Todas as rotas, exceto `/health` e `/auth/login`, exigem:

```http
Authorization: Bearer <token>
```

## Autenticacao

### POST /auth/login

```json
{
  "email": "<ADMIN_EMAIL>",
  "password": "<ADMIN_PASSWORD>"
}
```

Resposta:

```json
{
  "token": "...",
  "user": {
    "id": 1,
    "name": "Administrador",
    "email": "<ADMIN_EMAIL>",
    "role": "admin"
  }
}
```

### GET /auth/me

Retorna o usuario autenticado.

## Painel

### GET /dashboard

Retorna totais de clientes, fornecedores, produtos, pedidos, receita e estoque baixo.

## Clientes

### GET /customers

Query opcional:

```text
?search=termo
```

### POST /customers

```json
{
  "code": "CLI001",
  "legalName": "Cliente Exemplo LTDA",
  "tradeName": "Cliente Exemplo",
  "document": "12.345.678/0001-90",
  "email": "cliente@empresa.com",
  "phone": "(11) 99999-9999",
  "address": "Rua A, 100",
  "city": "Sao Paulo",
  "state": "SP",
  "creditLimit": 5000,
  "status": "active"
}
```

Tambem disponivel:

- `GET /customers/:id`
- `PUT /customers/:id`
- `DELETE /customers/:id`

## Fornecedores

### POST /suppliers

```json
{
  "code": "FOR001",
  "legalName": "Fornecedor Exemplo LTDA",
  "document": "23.456.789/0001-10",
  "email": "contato@fornecedor.com",
  "phone": "(31) 3333-3333",
  "address": "Av. B, 200",
  "city": "Belo Horizonte",
  "state": "MG",
  "productCategory": "Insumos",
  "status": "active"
}
```

Tambem disponivel:

- `GET /suppliers`
- `GET /suppliers/:id`
- `PUT /suppliers/:id`
- `DELETE /suppliers/:id`

## Produtos

### POST /products

```json
{
  "sku": "PROD001",
  "name": "Produto Exemplo",
  "description": "Item de venda",
  "category": "Geral",
  "unit": "UN",
  "costPrice": 10,
  "salePrice": 20,
  "stockQuantity": 100,
  "minStock": 10,
  "status": "active"
}
```

Tambem disponivel:

- `GET /products`
- `GET /products/:id`
- `PUT /products/:id`
- `DELETE /products/:id`

## Pedidos

### POST /sales-orders

```json
{
  "customerId": 1,
  "notes": "Entrega comercial",
  "items": [
    {
      "productId": 1,
      "quantity": 2
    }
  ]
}
```

A API calcula preco, total e baixa estoque dentro de transacao.

Tambem disponivel:

- `GET /sales-orders`
- `GET /sales-orders/:id`
