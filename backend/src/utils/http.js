const fs = require('fs');
const path = require('path');

const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);

  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body)
  });
  res.end(body);
}

function sendNoContent(res) {
  res.writeHead(204);
  res.end();
}

function notFound(res) {
  sendJson(res, 404, { error: 'Recurso nao encontrado' });
}

function badRequest(res, message) {
  sendJson(res, 400, { error: message });
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';

    req.on('data', (chunk) => {
      raw += chunk;

      if (raw.length > 1024 * 1024) {
        reject(Object.assign(new Error('Payload muito grande'), { statusCode: 413 }));
        req.destroy();
      }
    });

    req.on('end', () => {
      if (!raw) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(Object.assign(error, { statusCode: 400, publicMessage: 'JSON invalido' }));
      }
    });

    req.on('error', reject);
  });
}

function withSecurityHeaders(res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'");
}

function serveStatic(req, res, publicDir) {
  const requestUrl = new URL(req.url, 'http://localhost');
  const pathname = requestUrl.pathname === '/' ? '/index.html' : requestUrl.pathname;
  const normalizedPath = path.normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(publicDir, normalizedPath);
  const resolvedPublicDir = path.resolve(publicDir);
  const resolvedFilePath = path.resolve(filePath);

  if (!resolvedFilePath.startsWith(resolvedPublicDir)) {
    notFound(res);
    return;
  }

  if (!fs.existsSync(resolvedFilePath) || !fs.statSync(resolvedFilePath).isFile()) {
    notFound(res);
    return;
  }

  const extension = path.extname(resolvedFilePath);
  const contentType = MIME_TYPES[extension] || 'application/octet-stream';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': extension === '.html' ? 'no-store' : 'public, max-age=3600'
  });
  fs.createReadStream(resolvedFilePath).pipe(res);
}

function handleError(res, error) {
  if (error.name === 'ValidationError') {
    sendJson(res, error.statusCode, { error: 'Dados invalidos', details: error.errors });
    return;
  }

  if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
    sendJson(res, 409, { error: 'Registro duplicado' });
    return;
  }

  const statusCode = error.statusCode || 500;
  const message = error.publicMessage || (statusCode === 500 ? 'Erro interno' : error.message);

  sendJson(res, statusCode, { error: message });
}

module.exports = {
  badRequest,
  handleError,
  notFound,
  parseJsonBody,
  sendJson,
  sendNoContent,
  serveStatic,
  withSecurityHeaders
};
