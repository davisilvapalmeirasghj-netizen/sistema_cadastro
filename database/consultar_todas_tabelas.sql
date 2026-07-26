-- Consulta geral das tabelas do ERP.
-- Execute em um cliente SQLite apontando para data/erp.sqlite.

SELECT 'users' AS tabela, *
FROM users;

SELECT 'customers' AS tabela, *
FROM customers;

SELECT 'suppliers' AS tabela, *
FROM suppliers;

SELECT 'products' AS tabela, *
FROM products;

SELECT 'sales_orders' AS tabela, *
FROM sales_orders;

SELECT 'sales_order_items' AS tabela, *
FROM sales_order_items;

SELECT 'audit_logs' AS tabela, *
FROM audit_logs;

-- Visao consolidada de pedidos, cliente e itens.
SELECT
    so.id AS pedido_id,
    so.order_number AS numero_pedido,
    so.status AS status_pedido,
    so.total_amount AS total_pedido,
    so.created_at AS criado_em,
    c.code AS codigo_cliente,
    c.legal_name AS cliente,
    p.sku AS sku_produto,
    p.name AS produto,
    soi.quantity AS quantidade,
    soi.unit_price AS preco_unitario,
    soi.line_total AS total_item
FROM sales_orders so
JOIN customers c ON c.id = so.customer_id
JOIN sales_order_items soi ON soi.sales_order_id = so.id
JOIN products p ON p.id = soi.product_id
ORDER BY so.id DESC, soi.id ASC;
