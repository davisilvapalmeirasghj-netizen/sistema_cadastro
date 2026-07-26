-- Consulta geral para MySQL/phpMyAdmin.
-- Execute depois de criar as tabelas em database/mysql_criar_tabelas_erp.sql.

USE sistema_cadastro;

SELECT 'users' AS tabela, users.*
FROM users;

SELECT 'customers' AS tabela, customers.*
FROM customers;

SELECT 'suppliers' AS tabela, suppliers.*
FROM suppliers;

SELECT 'products' AS tabela, products.*
FROM products;

SELECT 'sales_orders' AS tabela, sales_orders.*
FROM sales_orders;

SELECT 'sales_order_items' AS tabela, sales_order_items.*
FROM sales_order_items;

SELECT 'audit_logs' AS tabela, audit_logs.*
FROM audit_logs;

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
