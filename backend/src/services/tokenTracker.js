// ─── Token Usage Tracker ────────────────────────────────────
const prisma = require('../config/database');
const logger = require('../utils/logger');
const { Gauge } = require('prom-client');

// Prometheus gauge for token usage
const tokenUsageGauge = new Gauge({
  name: 'ai_app_token_usage_total',
  help: 'Total AI tokens used',
  labelNames: ['userId', 'provider'],
});

/**
 * Track AI token usage for a user
 */
async function trackUsage(userId, tokens, provider, model) {
  try {
    await prisma.tokenUsage.create({
      data: {
        userId,
        tokensUsed: tokens,
        provider,
        model,
      },
    });

    tokenUsageGauge.inc({ userId, provider }, tokens);
    logger.debug(`Token usage tracked: ${tokens} tokens for user ${userId} (${provider}/${model})`);
  } catch (err) {
    logger.error('Failed to track token usage:', err);
  }
}

/**
 * Get token usage for a user in the current billing period
 */
async function getUsage(userId, startDate = null) {
  const periodStart = startDate || getFirstOfMonth();

  const usage = await prisma.tokenUsage.aggregate({
    where: {
      userId,
      date: { gte: periodStart },
    },
    _sum: { tokensUsed: true },
    _count: true,
  });

  return {
    totalTokens: usage._sum.tokensUsed || 0,
    requestCount: usage._count || 0,
    periodStart,
  };
}

/**
 * Get daily usage breakdown for charts
 */
async function getDailyUsage(userId, days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const usage = await prisma.tokenUsage.groupBy({
    by: ['provider'],
    where: {
      userId,
      date: { gte: startDate },
    },
    _sum: { tokensUsed: true },
    _count: true,
  });

  return usage;
}

/**
 * Get first day of the current month
 */
function getFirstOfMonth() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), 1);
}

module.exports = {
  trackUsage,
  getUsage,
  getDailyUsage,
};
