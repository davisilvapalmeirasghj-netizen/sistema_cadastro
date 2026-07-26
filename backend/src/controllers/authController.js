const authService = require('../services/authService');
const { validateLogin } = require('../utils/validation');
const { parseJsonBody, sendJson } = require('../utils/http');

async function login(req, res) {
  const payload = await parseJsonBody(req);
  const credentials = validateLogin(payload);
  const result = authService.login(credentials);

  sendJson(res, 200, result);
}

function me(req, res) {
  sendJson(res, 200, { user: req.user });
}

module.exports = {
  login,
  me
};
