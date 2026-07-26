const { execFile } = require('child_process');
const { config } = require('../config/env');

const url = `http://localhost:${config.port}`;

function openUrl(targetUrl) {
  if (process.platform === 'win32') {
    execFile('rundll32', ['url.dll,FileProtocolHandler', targetUrl]);
    return;
  }

  if (process.platform === 'darwin') {
    execFile('open', [targetUrl]);
    return;
  }

  execFile('xdg-open', [targetUrl]);
}

openUrl(url);
console.log(`Abrindo ERP em ${url}`);
