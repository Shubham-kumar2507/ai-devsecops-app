// ─── Chat Route Tests ───────────────────────────────────────
const { signAccessToken } = require('../src/utils/jwt');

describe('Chat Functionality', () => {
  describe('JWT Token Utilities', () => {
    it('should sign and verify a valid access token', () => {
      const { verifyAccessToken } = require('../src/utils/jwt');
      const token = signAccessToken({ userId: 'test-123', email: 'test@example.com' });

      expect(token).toBeDefined();
      expect(typeof token).toBe('string');

      const decoded = verifyAccessToken(token);
      expect(decoded).not.toBeNull();
      expect(decoded.userId).toBe('test-123');
    });

    it('should reject an invalid token', () => {
      const { verifyAccessToken } = require('../src/utils/jwt');
      const decoded = verifyAccessToken('invalid-token');
      expect(decoded).toBeNull();
    });
  });

  describe('Rate Limiter', () => {
    it('should export rate limiter factory functions', () => {
      const { createRateLimiter, authRateLimiter } = require('../src/middleware/rateLimiter');
      expect(typeof createRateLimiter).toBe('function');
      expect(typeof authRateLimiter).toBe('function');
    });
  });

  describe('Config', () => {
    it('should have default configuration values', () => {
      const config = require('../src/config');
      expect(config.port).toBe(4000);
      expect(config.aiProvider).toBeDefined();
      expect(config.rateLimitFree).toBeGreaterThan(0);
      expect(config.rateLimitPro).toBeGreaterThan(config.rateLimitFree);
    });
  });
});
