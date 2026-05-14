// ─── JWT Authentication Middleware ──────────────────────────
const { verifyAccessToken } = require('../utils/jwt');
const prisma = require('../config/database');
const logger = require('../utils/logger');

/**
 * Middleware to authenticate requests via JWT Bearer token.
 * Attaches req.user with { id, email, role, tier }
 */
async function authenticate(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyAccessToken(token);

    if (!decoded) {
      return res.status(401).json({
        success: false,
        error: 'Invalid or expired token.',
      });
    }

    // Fetch user from DB to get latest role/tier
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, email: true, name: true, role: true, tier: true },
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found.',
      });
    }

    req.user = user;
    next();
  } catch (err) {
    logger.error('Auth middleware error:', err);
    return res.status(500).json({
      success: false,
      error: 'Authentication error.',
    });
  }
}

/**
 * Middleware to restrict access to admin users only
 */
function requireAdmin(req, res, next) {
  if (req.user?.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: 'Admin access required.',
    });
  }
  next();
}

module.exports = { authenticate, requireAdmin };
