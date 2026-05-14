// ─── Redis Client ───────────────────────────────────────────
const Redis = require('ioredis');
const config = require('./index');
const logger = require('../utils/logger');

let redis;

try {
  redis = new Redis(config.redisUrl, {
    maxRetriesPerRequest: 3,
    retryDelayOnFailover: 100,
    lazyConnect: true,
    reconnectOnError(err) {
      const targetErrors = ['READONLY', 'ECONNREFUSED'];
      return targetErrors.some(e => err.message.includes(e));
    },
  });

  redis.on('connect', () => {
    logger.info('✅ Redis connected');
  });

  redis.on('error', (err) => {
    logger.error('❌ Redis error:', err.message);
  });

  redis.on('reconnecting', () => {
    logger.warn('🔄 Redis reconnecting...');
  });

  // Attempt initial connection
  redis.connect().catch((err) => {
    logger.warn('⚠️ Redis not available, rate limiting will use in-memory fallback:', err.message);
  });
} catch (err) {
  logger.warn('⚠️ Redis initialization failed, using null client:', err.message);
  redis = null;
}

module.exports = redis;
