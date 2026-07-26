const authService = require('../services/authService');
const { sendJson } = require('../utils/http');

function requireAuth(req, res) {
  const authorization = req.headers.authorization || '';
  const [type, token] = authorization.split(' ');

  if (type !== 'Bearer' || !token) {
    sendJson(res, 401, { error: 'Autenticacao obrigatoria' });
    return false;
  }

  const user = authService.resolveUserFromToken(token);

  if (!user) {
    sendJson(res, 401, { error: 'Sessao invalida ou expirada' });
    return false;
  }

  req.user = user;
  return true;
}

module.exports = { requireAuth };
