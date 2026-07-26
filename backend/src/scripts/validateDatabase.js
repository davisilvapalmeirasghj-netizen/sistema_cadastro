const fs = require('fs');
const path = require('path');
const { DatabaseSync } = require('node:sqlite');
const { config } = require('../config/env');
const { hashPassword } = require('../utils/security');

const schemaPath = path.resolve(process.cwd(), 'database/schema.sql');
const databasePath = path.resolve(process.cwd(), config.databaseFile);
const originalPrototypeTables = ['pessoas'];

function listUserTables(db) {
  return db.prepare(`
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
      AND name NOT LIKE 'sqlite_%'
    ORDER BY name
  `).all().map((row) => row.name);
}

function parseExpectedTables(schema) {
  return [...schema.matchAll(/CREATE TABLE IF NOT EXISTS\s+([a-z_]+)/gi)]
    .map((match) => match[1])
    .sort();
}

function ensureAdminUser(db) {
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(config.adminEmail.toLowerCase());

  if (existing) {
    return false;
  }

  db.prepare(`
    INSERT INTO users (name, email, password_hash, role)
    VALUES (?, ?, ?, 'admin')
  `).run(
    config.adminName,
    config.adminEmail.toLowerCase(),
    hashPassword(config.adminPassword)
  );

  return true;
}

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

const schema = fs.readFileSync(schemaPath, 'utf8');
const expectedTables = parseExpectedTables(schema);
const db = new DatabaseSync(databasePath);

try {
  db.exec('PRAGMA foreign_keys = ON');

  const beforeTables = listUserTables(db);
  const missingBefore = expectedTables.filter((table) => !beforeTables.includes(table));
  const newComparedToPrototype = expectedTables.filter((table) => !originalPrototypeTables.includes(table));
  const connectionCheck = db.prepare('SELECT 1 AS ok').get().ok === 1;

  db.exec(schema);
  const adminCreated = ensureAdminUser(db);

  const afterTables = listUserTables(db);
  const missingAfter = expectedTables.filter((table) => !afterTables.includes(table));
  const createdNow = expectedTables.filter((table) => !beforeTables.includes(table) && afterTables.includes(table));
  const tableCounts = Object.fromEntries(
    afterTables.map((table) => [
      table,
      db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total
    ])
  );

  console.log(JSON.stringify({
    database: databasePath,
    connected: connectionCheck,
    expectedTables,
    tablesBeforeMigration: beforeTables,
    tablesAddedComparedToPythonPrototype: newComparedToPrototype,
    missingBeforeMigration: missingBefore,
    createdNow,
    tablesAfterMigration: afterTables,
    missingAfterMigration: missingAfter,
    adminCreated,
    tableCounts
  }, null, 2));

  if (!connectionCheck || missingAfter.length > 0) {
    process.exitCode = 1;
  }
} finally {
  db.close();
}
