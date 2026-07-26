const { db } = require('../config/database');

function findByEmail(email) {
  return db.prepare(`
    SELECT id, name, email, password_hash, role, is_active
    FROM users
    WHERE email = ?
  `).get(email);
}

function findPublicById(id) {
  return db.prepare(`
    SELECT id, name, email, role
    FROM users
    WHERE id = ? AND is_active = 1
  `).get(id);
}

module.exports = {
  findByEmail,
  findPublicById
};
