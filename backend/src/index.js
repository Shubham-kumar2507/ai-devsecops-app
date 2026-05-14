// ─── AI DevSecOps Backend — Entry Point ─────────────────────
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { collectDefaultMetrics, register } = require('prom-client');

const config = require('./config');
const logger = require('./utils/logger');
const { errorHandler } = require('./middleware/errorHandler');
const { requestLogger } = require('./middleware/requestLogger');

// Routes
const authRoutes = require('./routes/auth');
const chatRoutes = require('./routes/chat');
const billingRoutes = require('./routes/billing');
const healthRoutes = require('./routes/health');

const app = express();

// ─── Prometheus Metrics ─────────────────────────────────────
collectDefaultMetrics({ prefix: 'ai_app_' });

// ─── Global Middleware ──────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: config.frontendUrl,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Stripe webhook needs raw body
app.use('/api/billing/webhook', express.raw({ type: 'application/json' }));

// JSON body parser for everything else
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Logging
app.use(morgan('combined', { stream: { write: (msg) => logger.info(msg.trim()) } }));
app.use(requestLogger);

// ─── Routes ─────────────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/billing', billingRoutes);
app.use('/health', healthRoutes);

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  try {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
  } catch (err) {
    res.status(500).end(err.message);
  }
});

// ─── 404 Handler ────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
    path: req.originalUrl,
  });
});

// ─── Error Handler ──────────────────────────────────────────
app.use(errorHandler);

// ─── Start Server ───────────────────────────────────────────
const PORT = config.port || 4000;

app.listen(PORT, '0.0.0.0', () => {
  logger.info(`🚀 Backend server running on port ${PORT}`);
  logger.info(`📊 Metrics available at /metrics`);
  logger.info(`💚 Health check at /health`);
  logger.info(`🤖 AI Provider: ${config.aiProvider}`);
  logger.info(`🌍 Environment: ${config.nodeEnv}`);
});

module.exports = app;
