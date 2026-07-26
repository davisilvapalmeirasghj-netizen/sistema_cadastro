const salesOrderService = require('../services/salesOrderService');
const { parseJsonBody, sendJson } = require('../utils/http');
const { validateSalesOrder } = require('../utils/validation');

function parseId(params) {
  const id = Number(params.id);

  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error('ID invalido');
    error.statusCode = 400;
    throw error;
  }

  return id;
}

function list(_req, res) {
  sendJson(res, 200, { data: salesOrderService.list() });
}

function get(_req, res, params) {
  const order = salesOrderService.getById(parseId(params));

  if (!order) {
    const error = new Error('Pedido nao encontrado');
    error.statusCode = 404;
    throw error;
  }

  sendJson(res, 200, { data: order });
}

async function create(req, res) {
  const payload = await parseJsonBody(req);
  const validated = validateSalesOrder(payload);
  const order = salesOrderService.create(validated);

  sendJson(res, 201, { data: order });
}

module.exports = {
  create,
  get,
  list
};
