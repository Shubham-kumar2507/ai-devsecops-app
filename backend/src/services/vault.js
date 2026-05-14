// ─── HashiCorp Vault Service ────────────────────────────────
const config = require('../config');
const logger = require('../utils/logger');

let vault = null;

/**
 * Initialize Vault client if enabled
 */
async function initVault() {
  if (!config.vaultEnabled) {
    logger.info('Vault disabled, using environment variables for secrets');
    return;
  }

  try {
    const vaultClient = require('node-vault')({
      apiVersion: 'v1',
      endpoint: config.vaultAddr,
      token: config.vaultToken,
    });

    // Verify connection
    await vaultClient.health();
    vault = vaultClient;
    logger.info('✅ Vault connected successfully');
  } catch (err) {
    logger.warn('⚠️ Vault connection failed, falling back to env vars:', err.message);
    vault = null;
  }
}

/**
 * Read a secret from Vault
 * Falls back to environment variable if Vault is unavailable
 */
async function getSecret(path, key, envFallback) {
  // If Vault is available, try to read from it
  if (vault) {
    try {
      const result = await vault.read(`secret/data/${path}`);
      const value = result.data?.data?.[key];
      if (value) {
        return value;
      }
    } catch (err) {
      logger.warn(`Vault read failed for ${path}/${key}:`, err.message);
    }
  }

  // Fallback to environment variable
  return process.env[envFallback] || null;
}

/**
 * Write a secret to Vault
 */
async function setSecret(path, data) {
  if (!vault) {
    throw new Error('Vault is not available');
  }

  await vault.write(`secret/data/${path}`, { data });
  logger.info(`Secret written to Vault: ${path}`);
}

/**
 * List secrets at a path
 */
async function listSecrets(path) {
  if (!vault) {
    throw new Error('Vault is not available');
  }

  const result = await vault.list(`secret/metadata/${path}`);
  return result.data?.keys || [];
}

/**
 * Check if Vault is connected
 */
function isConnected() {
  return !!vault;
}

// Initialize on module load
initVault().catch(err => {
  logger.warn('Vault init error:', err.message);
});

module.exports = {
  getSecret,
  setSecret,
  listSecrets,
  isConnected,
  initVault,
};
