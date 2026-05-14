// ─── Health Check Routes ────────────────────────────────────
const express = require('express');
const router = express.Router();

const prisma = require('../config/database');
const redis = require('../config/redis');
const aiService = require('../services/ai');
const stripeService = require('../services/stripe');
const vaultService = require('../services/vault');
const logger = require('../utils/logger');

/**
 * GET /health
 * Basic health check (for load balancers)
 */
router.get('/', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    version: process.env.APP_VERSION || '1.0.0',
  });
});

/**
 * GET /health/ready
 * Readiness probe (checks all dependencies)
 */
router.get('/ready', async (req, res) => {
  const checks = {
    database: false,
    redis: false,
    ai: false,
    stripe: false,
    vault: false,
  };

  try {
    // Check PostgreSQL
    await prisma.$queryRaw`SELECT 1`;
    checks.database = true;
  } catch (err) {
    logger.warn('Health: DB check failed:', err.message);
  }

  try {
    // Check Redis
    if (redis && redis.status === 'ready') {
      await redis.ping();
      checks.redis = true;
    }
  } catch (err) {
    logger.warn('Health: Redis check failed:', err.message);
  }

  // Check AI service
  checks.ai = aiService.isAvailable();

  // Check Stripe
  checks.stripe = stripeService.isConfigured();

  // Check Vault
  checks.vault = vaultService.isConnected();

  const allHealthy = checks.database; // DB is the only critical dependency
  const statusCode = allHealthy ? 200 : 503;

  res.status(statusCode).json({
    status: allHealthy ? 'ready' : 'not_ready',
    timestamp: new Date().toISOString(),
    checks,
  });
});

/**
 * GET /health/live
 * Liveness probe (is the process alive?)
 */
router.get('/live', (req, res) => {
  res.json({
    status: 'alive',
    timestamp: new Date().toISOString(),
    pid: process.pid,
    memory: process.memoryUsage(),
  });
});

module.exports = router;
