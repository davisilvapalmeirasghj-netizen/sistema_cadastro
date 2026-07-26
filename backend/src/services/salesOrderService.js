const { db } = require('../config/database');

function nextOrderNumber() {
  const stamp = new Date().toISOString().slice(0, 10).replaceAll('-', '');
  const count = db.prepare(`
    SELECT COUNT(*) AS total
    FROM sales_orders
    WHERE order_number LIKE ?
  `).get(`PV-${stamp}-%`).total;

  return `PV-${stamp}-${String(count + 1).padStart(4, '0')}`;
}

function list() {
  return db.prepare(`
    SELECT
      sales_orders.id,
      sales_orders.order_number,
      sales_orders.status,
      sales_orders.total_amount,
      sales_orders.created_at,
      customers.legal_name AS customer_name
    FROM sales_orders
    JOIN customers ON customers.id = sales_orders.customer_id
    ORDER BY sales_orders.id DESC
  `).all();
}

function getById(id) {
  const order = db.prepare(`
    SELECT
      sales_orders.*,
      customers.legal_name AS customer_name
    FROM sales_orders
    JOIN customers ON customers.id = sales_orders.customer_id
    WHERE sales_orders.id = ?
  `).get(id);

  if (!order) {
    return null;
  }

  order.items = db.prepare(`
    SELECT
      sales_order_items.product_id,
      products.sku,
      products.name,
      sales_order_items.quantity,
      sales_order_items.unit_price,
      sales_order_items.line_total
    FROM sales_order_items
    JOIN products ON products.id = sales_order_items.product_id
    WHERE sales_order_items.sales_order_id = ?
  `).all(id);

  return order;
}

function create(input) {
  const customer = db.prepare('SELECT id FROM customers WHERE id = ? AND status = ?').get(input.customerId, 'active');

  if (!customer) {
    const error = new Error('Cliente ativo nao encontrado');
    error.statusCode = 422;
    throw error;
  }

  const productIds = input.items.map((item) => item.productId);
  const placeholders = productIds.map(() => '?').join(', ');
  const products = db.prepare(`
    SELECT id, sale_price, stock_quantity
    FROM products
    WHERE id IN (${placeholders}) AND status = 'active'
  `).all(...productIds);
  const productById = new Map(products.map((product) => [product.id, product]));

  let total = 0;
  const lines = input.items.map((item) => {
    const product = productById.get(item.productId);

    if (!product) {
      const error = new Error(`Produto ${item.productId} nao encontrado ou inativo`);
      error.statusCode = 422;
      throw error;
    }

    if (product.stock_quantity < item.quantity) {
      const error = new Error(`Estoque insuficiente para produto ${item.productId}`);
      error.statusCode = 422;
      throw error;
    }

    const lineTotal = Number((product.sale_price * item.quantity).toFixed(2));
    total += lineTotal;

    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: product.sale_price,
      lineTotal
    };
  });

  const orderNumber = nextOrderNumber();
  const createOrder = db.prepare(`
    INSERT INTO sales_orders (order_number, customer_id, status, total_amount, notes)
    VALUES (?, ?, 'confirmed', ?, ?)
  `);
  const createItem = db.prepare(`
    INSERT INTO sales_order_items (sales_order_id, product_id, quantity, unit_price, line_total)
    VALUES (?, ?, ?, ?, ?)
  `);
  const decrementStock = db.prepare(`
    UPDATE products
    SET stock_quantity = stock_quantity - ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  try {
    db.exec('BEGIN');
    const result = createOrder.run(orderNumber, input.customerId, Number(total.toFixed(2)), input.notes);
    const orderId = result.lastInsertRowid;

    for (const line of lines) {
      createItem.run(orderId, line.productId, line.quantity, line.unitPrice, line.lineTotal);
      decrementStock.run(line.quantity, line.productId);
    }

    db.exec('COMMIT');
    return getById(orderId);
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }

}

module.exports = {
  create,
  getById,
  list
};
