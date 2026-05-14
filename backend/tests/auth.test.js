// ─── Auth Route Tests ───────────────────────────────────────
const request = require('supertest');

// Mock Prisma before requiring app
jest.mock('../src/config/database', () => {
  const users = new Map();
  return {
    user: {
      findUnique: jest.fn(({ where }) => {
        return Promise.resolve(users.get(where.email || where.id) || null);
      }),
      create: jest.fn(({ data, select }) => {
        const user = {
          id: 'test-user-id',
          email: data.email,
          name: data.name,
          role: 'USER',
          tier: 'FREE',
          createdAt: new Date(),
          passwordHash: data.passwordHash,
        };
        users.set(data.email, user);
        users.set(user.id, user);
        if (select) {
          const result = {};
          Object.keys(select).forEach(key => {
            if (select[key]) result[key] = user[key];
          });
          return Promise.resolve(result);
        }
        return Promise.resolve(user);
      }),
    },
    refreshToken: {
      create: jest.fn(() => Promise.resolve({})),
      findUnique: jest.fn(() => Promise.resolve(null)),
      delete: jest.fn(() => Promise.resolve({})),
      deleteMany: jest.fn(() => Promise.resolve({})),
    },
    $queryRaw: jest.fn(() => Promise.resolve([{ 1: 1 }])),
    $disconnect: jest.fn(),
  };
});

// Mock Redis
jest.mock('../src/config/redis', () => null);

// Mock AI service
jest.mock('../src/services/ai', () => ({
  isAvailable: () => false,
  streamChat: jest.fn(),
}));

// Mock Stripe
jest.mock('../src/services/stripe', () => ({
  isConfigured: () => false,
}));

// Mock Vault
jest.mock('../src/services/vault', () => ({
  isConnected: () => false,
  getSecret: jest.fn(),
  initVault: jest.fn(),
}));

const app = require('../src/index');

describe('Auth Routes', () => {
  describe('POST /api/auth/register', () => {
    it('should register a new user', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'test@example.com',
          name: 'Test User',
          password: 'password123',
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe('test@example.com');
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.refreshToken).toBeDefined();
    });

    it('should reject registration with missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({ email: 'test@example.com' });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
    });

    it('should reject short passwords', async () => {
      const res = await request(app)
        .post('/api/auth/register')
        .send({
          email: 'new@example.com',
          name: 'Test',
          password: '123',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toContain('8 characters');
    });
  });

  describe('POST /api/auth/login', () => {
    it('should reject login with missing fields', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({ email: 'test@example.com' });

      expect(res.status).toBe(400);
    });

    it('should reject login with wrong credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: 'wrongpassword',
        });

      expect(res.status).toBe(401);
    });
  });

  describe('GET /health', () => {
    it('should return healthy status', async () => {
      const res = await request(app).get('/health');

      expect(res.status).toBe(200);
      expect(res.body.status).toBe('healthy');
    });
  });

  describe('404 handler', () => {
    it('should return 404 for unknown routes', async () => {
      const res = await request(app).get('/api/unknown');

      expect(res.status).toBe(404);
      expect(res.body.error).toBe('Route not found');
    });
  });
});
