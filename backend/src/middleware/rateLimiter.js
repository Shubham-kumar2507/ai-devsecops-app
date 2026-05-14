// ─── Rate Limiter Middleware ─────────────────────────────────
const rateLimit = require('express-rate-limit');
const config = require('../config');
const logger = require('../utils/logger');

// In-memory store as fallback
const memoryStore = new Map();

/**
 * Create a tier-aware rate limiter.
 * Free users: 20 req/min, Pro users: 100 req/min
 */
function createRateLimiter() {
  return rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: (req) => {
      const tier = req.user?.tier || 'FREE';
      switch (tier) {
        case 'PRO':
        case 'ENTERPRISE':
          return config.rateLimitPro;
        default:
          return config.rateLimitFree;
      }
    },
    message: (req) => {
      const tier = req.user?.tier || 'FREE';
      const limit = tier === 'FREE' ? config.rateLimitFree : config.rateLimitPro;
      return {
        success: false,
        error: `Rate limit exceeded. ${limit} requests per minute allowed on ${tier} tier.`,
        tier,
        limit,
        upgradeUrl: tier === 'FREE' ? '/billing' : null,
      };
    },
    standardHeaders: true,  // Return rate limit info in headers
    legacyHeaders: false,
    keyGenerator: (req) => {
      // Use user ID if authenticated, otherwise IP
      return req.user?.id || req.ip;
    },
    handler: (req, res, next, options) => {
      logger.warn(`Rate limit exceeded for ${req.user?.id || req.ip}`);
      res.status(429).json(options.message(req));
    },
    skip: (req) => {
      // Skip rate limiting for health checks
      return req.path === '/health' || req.path === '/ready';
    },
  });
}

/**
 * Lightweight rate limiter for auth routes (prevent brute force)
 */
const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,                   // 10 attempts per 15 min
  message: {
    success: false,
    error: 'Too many authentication attempts. Try again in 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = { createRateLimiter, authRateLimiter };
