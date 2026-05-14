// ─── Request Logger Middleware ───────────────────────────────
const { v4: uuidv4 } = require('uuid');
const { Counter, Histogram } = require('prom-client');

// Prometheus metrics
const httpRequestsTotal = new Counter({
  name: 'ai_app_http_requests_total',
  help: 'Total HTTP requests',
  labelNames: ['method', 'path', 'status'],
});

const httpRequestDuration = new Histogram({
  name: 'ai_app_http_request_duration_seconds',
  help: 'HTTP request duration in seconds',
  labelNames: ['method', 'path', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
});

/**
 * Adds request ID and tracks Prometheus metrics
 */
function requestLogger(req, res, next) {
  // Add unique request ID
  req.id = req.headers['x-request-id'] || uuidv4();
  res.setHeader('X-Request-ID', req.id);

  // Track request duration
  const start = Date.now();

  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const path = req.route?.path || req.path;

    httpRequestsTotal.inc({
      method: req.method,
      path,
      status: res.statusCode,
    });

    httpRequestDuration.observe(
      { method: req.method, path, status: res.statusCode },
      duration
    );
  });

  next();
}

module.exports = { requestLogger };
