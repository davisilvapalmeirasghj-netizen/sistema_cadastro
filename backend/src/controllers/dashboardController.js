const { db } = require('../config/database');
const { sendJson } = require('../utils/http');

function getSummary(_req, res) {
  const summary = {
    customers: db.prepare("SELECT COUNT(*) AS total FROM customers WHERE status = 'active'").get().total,
    suppliers: db.prepare("SELECT COUNT(*) AS total FROM suppliers WHERE status = 'active'").get().total,
    products: db.prepare("SELECT COUNT(*) AS total FROM products WHERE status = 'active'").get().total,
    lowStock: db.prepare("SELECT COUNT(*) AS total FROM products WHERE stock_quantity <= min_stock AND status = 'active'").get().total,
    revenue: db.prepare("SELECT COALESCE(SUM(total_amount), 0) AS total FROM sales_orders WHERE status = 'confirmed'").get().total,
    orders: db.prepare("SELECT COUNT(*) AS total FROM sales_orders").get().total
  };

  sendJson(res, 200, { data: summary });
}

module.exports = { getSummary };
