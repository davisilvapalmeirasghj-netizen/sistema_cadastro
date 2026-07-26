const fs = require('fs');
const path = require('path');

function loadDotEnv() {
  const envPath = path.resolve(process.cwd(), '.env');

  if (!fs.existsSync(envPath)) {
    return;
  }

  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#') || !trimmed.includes('=')) {
      continue;
    }

    const separatorIndex = trimmed.indexOf('=');
    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();

    if (key && process.env[key] === undefined) {
      process.env[key] = value;
    }
  }
}

loadDotEnv();

function required(name, fallback) {
  const value = process.env[name] || fallback;

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

function numberFromEnv(name, fallback) {
  const value = Number(required(name, fallback));

  if (!Number.isFinite(value) || value <= 0) {
    throw new Error(`Environment variable ${name} must be a positive number`);
  }

  return value;
}

const config = {
  nodeEnv: required('NODE_ENV', 'development'),
  port: numberFromEnv('PORT', '3000'),
  databaseFile: required('DATABASE_FILE', 'data/erp.sqlite'),
  tokenSecret: required('TOKEN_SECRET'),
  tokenTtlSeconds: numberFromEnv('TOKEN_TTL_SECONDS', '28800'),
  adminName: required('ADMIN_NAME', 'Administrador'),
  adminEmail: required('ADMIN_EMAIL'),
  adminPassword: required('ADMIN_PASSWORD')
};

if (config.tokenSecret.length < 32) {
  throw new Error('TOKEN_SECRET must contain at least 32 characters');
}

if (config.adminPassword.length < 10) {
  throw new Error('ADMIN_PASSWORD must contain at least 10 characters');
}

if (
  config.nodeEnv === 'production' &&
  (
    config.tokenSecret.includes('replace_') ||
    config.adminPassword.includes('replace_') ||
    config.adminEmail.endsWith('.invalid')
  )
) {
  throw new Error('Production environment cannot use placeholder credentials');
}

module.exports = { config };
