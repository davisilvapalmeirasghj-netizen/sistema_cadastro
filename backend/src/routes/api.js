const authController = require('../controllers/authController');
const dashboardController = require('../controllers/dashboardController');
const entityController = require('../controllers/entityController');
const salesOrderController = require('../controllers/salesOrderController');
const { requireAuth } = require('../middleware/auth');
const { loginRateLimit } = require('../middleware/rateLimit');
const { notFound, sendJson } = require('../utils/http');

const routes = [];

function add(method, pattern, handler, options = {}) {
  routes.push({
    method,
    pattern,
    handler,
    public: Boolean(options.public),
    rateLimited: Boolean(options.rateLimited)
  });
}

function matchRoute(method, pathname) {
  for (const route of routes) {
    if (route.method !== method) {
      continue;
    }

    const names = [];
    const regex = new RegExp(`^${route.pattern.replace(/:([A-Za-z]+)/g, (_, name) => {
      names.push(name);
      return '([0-9]+)';
    })}$`);
    const match = pathname.match(regex);

    if (match) {
      const params = Object.fromEntries(names.map((name, index) => [name, match[index + 1]]));
      return { route, params };
    }
  }

  return null;
}

add('GET', '/api/health', (_req, res) => sendJson(res, 200, { status: 'ok' }), { public: true });
add('POST', '/api/auth/login', authController.login, { public: true, rateLimited: true });
add('GET', '/api/auth/me', authController.me);
add('GET', '/api/dashboard', dashboardController.getSummary);

for (const entity of ['customers', 'suppliers', 'products']) {
  add('GET', `/api/${entity}`, entityController.list(entity));
  add('GET', `/api/${entity}/:id`, entityController.get(entity));
  add('POST', `/api/${entity}`, entityController.create(entity));
  add('PUT', `/api/${entity}/:id`, entityController.update(entity));
  add('DELETE', `/api/${entity}/:id`, entityController.remove(entity));
}

add('GET', '/api/sales-orders', salesOrderController.list);
add('GET', '/api/sales-orders/:id', salesOrderController.get);
add('POST', '/api/sales-orders', salesOrderController.create);

async function handleApi(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const matched = matchRoute(req.method, url.pathname);

  if (!matched) {
    notFound(res);
    return;
  }

  const { route, params } = matched;

  if (route.rateLimited && !loginRateLimit(req, res)) {
    return;
  }

  if (!route.public && !requireAuth(req, res)) {
    return;
  }

  await route.handler(req, res, params);
}

module.exports = { handleApi };
