// ─── Billing Routes ─────────────────────────────────────────
const express = require('express');
const router = express.Router();

const { authenticate } = require('../middleware/authenticate');
const stripeService = require('../services/stripe');
const tokenTracker = require('../services/tokenTracker');
const logger = require('../utils/logger');

/**
 * POST /api/billing/checkout
 * Create a Stripe checkout session
 */
router.post('/checkout', authenticate, async (req, res, next) => {
  try {
    const { priceId } = req.body;

    if (!priceId) {
      return res.status(400).json({
        success: false,
        error: 'Price ID is required.',
      });
    }

    if (!stripeService.isConfigured()) {
      return res.status(503).json({
        success: false,
        error: 'Billing service is not configured.',
      });
    }

    const session = await stripeService.createCheckoutSession(req.user, priceId);

    res.json({
      success: true,
      data: { url: session.url },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/billing/portal
 * Create a Stripe customer portal session
 */
router.post('/portal', authenticate, async (req, res, next) => {
  try {
    if (!req.user.stripeId) {
      return res.status(400).json({
        success: false,
        error: 'No billing account found. Subscribe to a plan first.',
      });
    }

    const session = await stripeService.createPortalSession(req.user.stripeId);

    res.json({
      success: true,
      data: { url: session.url },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/billing/subscription
 * Get current subscription status
 */
router.get('/subscription', authenticate, async (req, res, next) => {
  try {
    const subscription = await stripeService.getSubscription(req.user.id);
    const usage = await tokenTracker.getUsage(req.user.id);

    res.json({
      success: true,
      data: {
        subscription,
        tier: req.user.tier,
        usage,
      },
    });
  } catch (err) {
    next(err);
  }
});

/**
 * POST /api/billing/webhook
 * Handle Stripe webhook events
 * Note: Raw body is already parsed in index.js
 */
router.post('/webhook', async (req, res, next) => {
  try {
    const signature = req.headers['stripe-signature'];

    if (!signature) {
      return res.status(400).json({
        success: false,
        error: 'Missing Stripe signature.',
      });
    }

    await stripeService.handleWebhook(req.body, signature);

    res.json({ received: true });
  } catch (err) {
    logger.error('Webhook error:', err);
    res.status(400).json({
      success: false,
      error: `Webhook error: ${err.message}`,
    });
  }
});

module.exports = router;
