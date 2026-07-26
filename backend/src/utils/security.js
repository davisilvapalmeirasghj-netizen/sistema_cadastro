const crypto = require('crypto');

function base64Url(input) {
  return Buffer.from(input).toString('base64url');
}

function sign(value, secret) {
  return crypto.createHmac('sha256', secret).update(value).digest('base64url');
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('base64url');
  const hash = crypto.pbkdf2Sync(password, salt, 120000, 32, 'sha256').toString('base64url');

  return `pbkdf2_sha256$120000$${salt}$${hash}`;
}

function verifyPassword(password, storedHash) {
  const [algorithm, iterationsRaw, salt, expected] = String(storedHash).split('$');

  if (algorithm !== 'pbkdf2_sha256' || !iterationsRaw || !salt || !expected) {
    return false;
  }

  const iterations = Number(iterationsRaw);
  const current = crypto.pbkdf2Sync(password, salt, iterations, 32, 'sha256').toString('base64url');

  return crypto.timingSafeEqual(Buffer.from(current), Buffer.from(expected));
}

function createToken(payload, secret, ttlSeconds) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const body = {
    ...payload,
    iat: issuedAt,
    exp: issuedAt + ttlSeconds
  };

  const encodedBody = base64Url(JSON.stringify(body));
  const signature = sign(encodedBody, secret);

  return `${encodedBody}.${signature}`;
}

function verifyToken(token, secret) {
  try {
    const [encodedBody, signature] = String(token || '').split('.');

    if (!encodedBody || !signature) {
      return null;
    }

    const expectedSignature = sign(encodedBody, secret);

    if (signature.length !== expectedSignature.length) {
      return null;
    }

    if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature))) {
      return null;
    }

    const payload = JSON.parse(Buffer.from(encodedBody, 'base64url').toString('utf8'));

    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payload;
  } catch (_error) {
    return null;
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

module.exports = {
  createToken,
  escapeHtml,
  hashPassword,
  verifyPassword,
  verifyToken
};
