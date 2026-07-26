const { db } = require('../config/database');

const entityConfig = {
  customers: {
    table: 'customers',
    columns: ['code', 'legal_name', 'trade_name', 'document', 'email', 'phone', 'address', 'city', 'state', 'credit_limit', 'status'],
    searchable: ['code', 'legal_name', 'trade_name', 'document']
  },
  suppliers: {
    table: 'suppliers',
    columns: ['code', 'legal_name', 'document', 'email', 'phone', 'address', 'city', 'state', 'product_category', 'status'],
    searchable: ['code', 'legal_name', 'document', 'product_category']
  },
  products: {
    table: 'products',
    columns: ['sku', 'name', 'description', 'category', 'unit', 'cost_price', 'sale_price', 'stock_quantity', 'min_stock', 'status'],
    searchable: ['sku', 'name', 'category']
  }
};

function findAll(entity, search = '') {
  const config = entityConfig[entity];
  const trimmedSearch = String(search || '').trim();

  if (!trimmedSearch) {
    return db.prepare(`SELECT * FROM ${config.table} ORDER BY id DESC`).all();
  }

  const clauses = config.searchable.map((column) => `${column} LIKE ?`).join(' OR ');
  const args = config.searchable.map(() => `%${trimmedSearch}%`);

  return db.prepare(`SELECT * FROM ${config.table} WHERE ${clauses} ORDER BY id DESC`).all(...args);
}

function findById(entity, id) {
  const config = entityConfig[entity];

  return db.prepare(`SELECT * FROM ${config.table} WHERE id = ?`).get(id);
}

function create(entity, values) {
  const config = entityConfig[entity];
  const placeholders = config.columns.map(() => '?').join(', ');
  const statement = db.prepare(`
    INSERT INTO ${config.table} (${config.columns.join(', ')})
    VALUES (${placeholders})
  `);

  const result = statement.run(...config.columns.map((column) => values[column]));

  return findById(entity, result.lastInsertRowid);
}

function update(entity, id, values) {
  const config = entityConfig[entity];
  const assignments = config.columns.map((column) => `${column} = ?`).join(', ');
  const statement = db.prepare(`
    UPDATE ${config.table}
    SET ${assignments}, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `);

  const result = statement.run(...config.columns.map((column) => values[column]), id);

  if (result.changes === 0) {
    return null;
  }

  return findById(entity, id);
}

function remove(entity, id) {
  const config = entityConfig[entity];
  const result = db.prepare(`DELETE FROM ${config.table} WHERE id = ?`).run(id);

  return result.changes > 0;
}

module.exports = {
  create,
  findAll,
  findById,
  remove,
  update
};
