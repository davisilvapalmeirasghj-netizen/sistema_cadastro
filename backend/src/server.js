const http = require('http');
const path = require('path');
require('./config/database');
const { config } = require('./config/env');
const { handleApi } = require('./routes/api');
const { handleError, serveStatic, withSecurityHeaders } = require('./utils/http');

const publicDir = path.resolve(process.cwd(), 'frontend');

const server = http.createServer(async (req, res) => {
  withSecurityHeaders(res);

  try {
    if (req.url.startsWith('/api/')) {
      await handleApi(req, res);
      return;
    }

    serveStatic(req, res, publicDir);
  } catch (error) {
    handleError(res, error);
  }
});

server.listen(config.port, () => {
  console.log(`ERP disponivel em http://localhost:${config.port}`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`Porta ${config.port} ja esta em uso. Altere PORT no .env ou encerre o processo que usa essa porta.`);
    process.exit(1);
  }

  throw error;
});
