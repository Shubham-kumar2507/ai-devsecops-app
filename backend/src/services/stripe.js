// ─── Stripe Billing Service ─────────────────────────────────
const Stripe = require('stripe');
const config = require('../config');
const logger = require('../utils/logger');
const prisma = require('../config/database');

let stripe = null;
if (config.stripeSecretKey && !config.stripeSecretKey.includes('placeholder')) {
  stripe = new Stripe(config.stripeSecretKey, {
    apiVersion: '2024-12-18.acacia',
  });
}

/**
 * Create a Stripe customer for a user
 */
async function createCustomer(user) {
  if (!stripe) {
    logger.warn('Stripe not configured, skipping customer creation');
    return null;
  }

  const customer = await stripe.customers.create({
    email: user.email,
    name: user.name,
    metadata: { userId: user.id },
  });

  // Save Stripe ID to user
  await prisma.user.update({
    where: { id: user.id },
    data: { stripeId: customer.id },
  });

  return customer;
}

/**
 * Create a checkout session for plan upgrade
 */
async function createCheckoutSession(user, priceId) {
  if (!stripe) {
    throw new Error('Stripe is not configured.');
  }

  let customerId = user.stripeId;

  // Create Stripe customer if doesn't exist
  if (!customerId) {
    const customer = await createCustomer(user);
    customerId = customer.id;
  }

  const session = await stripe.checkout.sessions.create({
    customer: customerId,
    payment_method_types: ['card'],
    line_items: [
      {
        price: priceId,
        quantity: 1,
      },
    ],
    mode: 'subscription',
    success_url: `${config.frontendUrl}/billing?success=true`,
    cancel_url: `${config.frontendUrl}/billing?canceled=true`,
    metadata: { userId: user.id },
  });

  return session;
}

/**
 * Create a customer portal session (manage subscription)
 */
async function createPortalSession(customerId) {
  if (!stripe) {
    throw new Error('Stripe is not configured.');
  }

  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${config.frontendUrl}/billing`,
  });

  return session;
}

/**
 * Handle Stripe webhook events
 */
async function handleWebhook(body, signature) {
  if (!stripe) {
    throw new Error('Stripe is not configured.');
  }

  const event = stripe.webhooks.constructEvent(
    body,
    signature,
    config.stripeWebhookSecret
  );

  logger.info(`Stripe webhook: ${event.type}`);

  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object;
      const userId = session.metadata.userId;
      const subscriptionId = session.subscription;

      // Fetch subscription details
      const sub = await stripe.subscriptions.retrieve(subscriptionId);

      await prisma.subscription.upsert({
        where: { userId },
        create: {
          userId,
          stripeSubId: subscriptionId,
          stripePriceId: sub.items.data[0].price.id,
          status: 'ACTIVE',
          currentPeriodStart: new Date(sub.current_period_start * 1000),
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
        },
        update: {
          stripeSubId: subscriptionId,
          stripePriceId: sub.items.data[0].price.id,
          status: 'ACTIVE',
          currentPeriodStart: new Date(sub.current_period_start * 1000),
          currentPeriodEnd: new Date(sub.current_period_end * 1000),
        },
      });

      // Upgrade user tier
      await prisma.user.update({
        where: { id: userId },
        data: { tier: 'PRO' },
      });

      logger.info(`User ${userId} upgraded to PRO`);
      break;
    }

    case 'customer.subscription.deleted': {
      const sub = event.data.object;
      const dbSub = await prisma.subscription.findUnique({
        where: { stripeSubId: sub.id },
      });

      if (dbSub) {
        await prisma.subscription.update({
          where: { stripeSubId: sub.id },
          data: { status: 'CANCELED' },
        });

        await prisma.user.update({
          where: { id: dbSub.userId },
          data: { tier: 'FREE' },
        });

        logger.info(`Subscription canceled for user ${dbSub.userId}`);
      }
      break;
    }

    case 'invoice.payment_failed': {
      const invoice = event.data.object;
      const subId = invoice.subscription;

      await prisma.subscription.updateMany({
        where: { stripeSubId: subId },
        data: { status: 'PAST_DUE' },
      });

      logger.warn(`Payment failed for subscription ${subId}`);
      break;
    }

    default:
      logger.debug(`Unhandled Stripe event: ${event.type}`);
  }

  return event;
}

/**
 * Get subscription for a user
 */
async function getSubscription(userId) {
  return prisma.subscription.findUnique({
    where: { userId },
  });
}

/**
 * Check if Stripe is configured
 */
function isConfigured() {
  return !!stripe;
}

module.exports = {
  createCustomer,
  createCheckoutSession,
  createPortalSession,
  handleWebhook,
  getSubscription,
  isConfigured,
};
