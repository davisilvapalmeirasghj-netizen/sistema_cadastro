const { config } = require('../config/env');
const userRepository = require('../repositories/userRepository');
const { createToken, verifyPassword, verifyToken } = require('../utils/security');

function login(credentials) {
  const user = userRepository.findByEmail(credentials.email);

  if (!user || user.is_active !== 1 || !verifyPassword(credentials.password, user.password_hash)) {
    const error = new Error('Email ou senha invalidos');
    error.statusCode = 401;
    throw error;
  }

  const publicUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };

  return {
    token: createToken(publicUser, config.tokenSecret, config.tokenTtlSeconds),
    user: publicUser
  };
}

function resolveUserFromToken(token) {
  const payload = verifyToken(token, config.tokenSecret);

  if (!payload) {
    return null;
  }

  return userRepository.findPublicById(payload.id);
}

module.exports = {
  login,
  resolveUserFromToken
};
