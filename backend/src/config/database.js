const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { config } = require('./env');
const { hashPassword } = require('../utils/security');

const databasePath = path.resolve(process.cwd(), config.databaseFile);
const schemaPath = path.resolve(process.cwd(), 'database/schema.sql');

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const db = new DatabaseSync(databasePath);
db.exec('PRAGMA foreign_keys = ON');
db.exec('PRAGMA journal_mode = WAL');
db.exec(fs.readFileSync(schemaPath, 'utf8'));

function seedAdminUser() {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(config.adminEmail.toLowerCase());

  if (existing) {
    return;
  }

  db.prepare(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES (?, ?, ?, 'admin')
  `).run(
    config.adminName,
    config.adminEmail.toLowerCase(),
    hashPassword(config.adminPassword)
  );
}

seedAdminUser();

module.exports = { db };
