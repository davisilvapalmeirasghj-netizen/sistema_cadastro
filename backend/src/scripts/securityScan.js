const fs = require('fs');
const path = require('path');

const root = process.cwd();
const ignoredDirectories = new Set([
  '.git',
  'data',
  'node_modules',
  '__pycache__',
  'local'
]);
const ignoredFiles = new Set([
  'securityScan.js'
]);
const allowedExtensions = new Set([
  '.css',
  '.html',
  '.js',
  '.json',
  '.md',
  '.py',
  '.sql',
  '.txt',
  '.example',
  ''
]);

const forbiddenPatterns = [
  { name: 'senha de desenvolvimento antiga', pattern: /ChangeMe123!/ },
  { name: 'senha demo publica', pattern: /ERP@2026Demo!/ },
  { name: 'hash de senha commitado', pattern: /pbkdf2_sha256\$120000\$[A-Za-z0-9_-]{8,}\$[A-Za-z0-9_-]{16,}/ },
  { name: 'email admin local antigo', pattern: /admin@erp\.local/i },
  { name: 'email usuario demo local', pattern: /(ana\.admin|bruno\.manager|carla\.operator)@erp\.local/i },
  { name: 'cliente privado/demonstracao especifica', pattern: /\b(Sukhoi|Boeing|Mig)\b/i },
  { name: 'email operacional local', pattern: /(compras|vendas)@[a-z0-9.-]+\.local/i },
  { name: 'mysql root hardcoded', pattern: /user\s*=\s*["']root["']/i },
  { name: 'senha vazia hardcoded', pattern: /password\s*=\s*["']["']/i },
  { name: 'token secreto preenchido indevidamente', pattern: /TOKEN_SECRET=(?!replace_|<|$)[^\r\n]+/i }
];

function shouldSkipDirectory(directoryName) {
  return ignoredDirectories.has(directoryName);
}

function shouldScanFile(filePath) {
  const basename = path.basename(filePath);
  const extension = path.extname(filePath);

  if (basename.startsWith('.env') && basename !== '.env.example') {
    return false;
  }

  if (ignoredFiles.has(basename)) {
    return false;
  }

  return allowedExtensions.has(extension);
}

function walk(directory) {
  const entries = fs.readdirSync(directory, { withFileTypes: true });
  const files = [];

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!shouldSkipDirectory(entry.name)) {
        files.push(...walk(path.join(directory, entry.name)));
      }
      continue;
    }

    const fullPath = path.join(directory, entry.name);

    if (entry.isFile() && shouldScanFile(fullPath)) {
      files.push(fullPath);
    }
  }

  return files;
}

const findings = [];

for (const file of walk(root)) {
  const content = fs.readFileSync(file, 'utf8');
  const relativePath = path.relative(root, file);

  for (const rule of forbiddenPatterns) {
    if (rule.pattern.test(content)) {
      findings.push(`${relativePath}: ${rule.name}`);
    }
  }
}

if (findings.length > 0) {
  console.error('Security scan failed. Remova dados sensiveis antes do commit:');
  for (const finding of findings) {
    console.error(`- ${finding}`);
  }
  process.exit(1);
}

console.log('Security scan passed. Nenhum padrao sensivel conhecido foi encontrado.');
