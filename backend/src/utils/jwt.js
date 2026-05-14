// ─── JWT Utilities ──────────────────────────────────────────
const jwt = require('jsonwebtoken');
const config = require('../config');

/**
 * Sign an access token (short-lived)
 */
function signAccessToken(payload) {
  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiry,
    issuer: 'ai-devsecops',
    audience: 'ai-devsecops-users',
  });
}

/**
 * Sign a refresh token (long-lived)
 */
function signRefreshToken(payload) {
  return jwt.sign(payload, config.jwtRefreshSecret, {
    expiresIn: config.jwtRefreshExpiry,
    issuer: 'ai-devsecops',
    audience: 'ai-devsecops-users',
  });
}

/**
 * Verify an access token
 */
function verifyAccessToken(token) {
  try {
    return jwt.verify(token, config.jwtSecret, {
      issuer: 'ai-devsecops',
      audience: 'ai-devsecops-users',
    });
  } catch (err) {
    return null;
  }
}

/**
 * Verify a refresh token
 */
function verifyRefreshToken(token) {
  try {
    return jwt.verify(token, config.jwtRefreshSecret, {
      issuer: 'ai-devsecops',
      audience: 'ai-devsecops-users',
    });
  } catch (err) {
    return null;
  }
}

module.exports = {
  signAccessToken,
  signRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
};
