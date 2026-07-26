const { sendJson } = require('../utils/http');

const attemptsByIp = new Map();

function loginRateLimit(req, res) {
  const ip = req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const windowMs = 60 * 1000;
  const maxAttempts = 10;
  const current = attemptsByIp.get(ip) || [];
  const freshAttempts = current.filter((timestamp) => now - timestamp < windowMs);

  freshAttempts.push(now);
  attemptsByIp.set(ip, freshAttempts);

  if (freshAttempts.length > maxAttempts) {
    sendJson(res, 429, { error: 'Muitas tentativas. Aguarde um minuto.' });
    return false;
  }

  return true;
}

module.exports = { loginRateLimit };
