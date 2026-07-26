const repository = require('../repositories/entityRepository');

function toCustomerRow(input) {
  return {
    code: input.code.toUpperCase(),
    legal_name: input.legalName,
    trade_name: input.tradeName,
    document: input.document,
    email: input.email,
    phone: input.phone,
    address: input.address,
    city: input.city,
    state: input.state ? input.state.toUpperCase() : null,
    credit_limit: input.creditLimit,
    status: input.status
  };
}

function toSupplierRow(input) {
  return {
    code: input.code.toUpperCase(),
    legal_name: input.legalName,
    document: input.document,
    email: input.email,
    phone: input.phone,
    address: input.address,
    city: input.city,
    state: input.state ? input.state.toUpperCase() : null,
    product_category: input.productCategory,
    status: input.status
  };
}

function toProductRow(input) {
  return {
    sku: input.sku.toUpperCase(),
    name: input.name,
    description: input.description,
    category: input.category,
    unit: input.unit.toUpperCase(),
    cost_price: input.costPrice,
    sale_price: input.salePrice,
    stock_quantity: input.stockQuantity,
    min_stock: input.minStock,
    status: input.status
  };
}

function ensureFound(entity, id) {
  const row = repository.findById(entity, id);

  if (!row) {
    const error = new Error('Registro nao encontrado');
    error.statusCode = 404;
    throw error;
  }

  return row;
}

function list(entity, search) {
  return repository.findAll(entity, search);
}

function get(entity, id) {
  return ensureFound(entity, id);
}

function create(entity, row) {
  return repository.create(entity, row);
}

function update(entity, id, row) {
  const updated = repository.update(entity, id, row);

  if (!updated) {
    const error = new Error('Registro nao encontrado');
    error.statusCode = 404;
    throw error;
  }

  return updated;
}

function remove(entity, id) {
  if (!repository.remove(entity, id)) {
    const error = new Error('Registro nao encontrado');
    error.statusCode = 404;
    throw error;
  }
}

module.exports = {
  create,
  get,
  list,
  remove,
  toCustomerRow,
  toProductRow,
  toSupplierRow,
  update
};
