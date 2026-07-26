const entityService = require('../services/entityService');
const { parseJsonBody, sendJson, sendNoContent } = require('../utils/http');
const { validateCustomer, validateProduct, validateSupplier } = require('../utils/validation');

const validators = {
  customers: validateCustomer,
  suppliers: validateSupplier,
  products: validateProduct
};

const mappers = {
  customers: entityService.toCustomerRow,
  suppliers: entityService.toSupplierRow,
  products: entityService.toProductRow
};

function parseId(params) {
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error('ID invalido');
    error.statusCode = 400;
    throw error;
  }

  return id;
}

function list(entity) {
  return (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const rows = entityService.list(entity, url.searchParams.get('search') || '');

    sendJson(res, 200, { data: rows });
  };
}

function get(entity) {
  return (req, res, params) => {
    const row = entityService.get(entity, parseId(params));

    sendJson(res, 200, { data: row });
  };
}

function create(entity) {
  return async (req, res) => {
    const payload = await parseJsonBody(req);
    const validated = validators[entity](payload);
    const row = entityService.create(entity, mappers[entity](validated));

    sendJson(res, 201, { data: row });
  };
}

function update(entity) {
  return async (req, res, params) => {
    const payload = await parseJsonBody(req);
    const validated = validators[entity](payload);
    const row = entityService.update(entity, parseId(params), mappers[entity](validated));

    sendJson(res, 200, { data: row });
  };
}

function remove(entity) {
  return (req, res, params) => {
    entityService.remove(entity, parseId(params));
    sendNoContent(res);
  };
}

module.exports = {
  create,
  get,
  list,
  remove,
  update
};
