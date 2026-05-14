// ─── Centralized Configuration ──────────────────────────────
const config = {
  // Server
  nodeEnv: process.env.NODE_ENV || 'development',
  port: parseInt(process.env.PORT, 10) || 4000,
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',

  // Database
  databaseUrl: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/ai_devsecops',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',

  // Auth
  jwtSecret: process.env.JWT_SECRET || 'dev-jwt-secret',
  jwtRefreshSecret: process.env.JWT_REFRESH_SECRET || 'dev-refresh-secret',
  jwtExpiry: process.env.JWT_EXPIRY || '15m',
  jwtRefreshExpiry: process.env.JWT_REFRESH_EXPIRY || '7d',

  // AI Providers
  aiProvider: process.env.AI_PROVIDER || 'gemini',
  openaiApiKey: process.env.OPENAI_API_KEY || '',
  geminiApiKey: process.env.GEMINI_API_KEY || '',

  // Stripe
  stripeSecretKey: process.env.STRIPE_SECRET_KEY || '',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET || '',
  stripePriceFree: process.env.STRIPE_PRICE_FREE || '',
  stripePricePro: process.env.STRIPE_PRICE_PRO || '',

  // Vault
  vaultEnabled: process.env.VAULT_ENABLED === 'true',
  vaultAddr: process.env.VAULT_ADDR || 'http://localhost:8200',
  vaultToken: process.env.VAULT_TOKEN || '',

  // Rate Limiting
  rateLimitFree: parseInt(process.env.RATE_LIMIT_FREE, 10) || 20,
  rateLimitPro: parseInt(process.env.RATE_LIMIT_PRO, 10) || 100,
};

// Validate critical configs in production
if (config.nodeEnv === 'production') {
  const required = ['jwtSecret', 'databaseUrl'];
  for (const key of required) {
    if (!config[key] || config[key].startsWith('dev-')) {
      console.error(`❌ Missing or insecure config: ${key}`);
      process.exit(1);
    }
  }
}

module.exports = config;
