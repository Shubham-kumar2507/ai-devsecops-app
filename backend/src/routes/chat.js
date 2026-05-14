// ─── Chat Routes ────────────────────────────────────────────
const express = require('express');
const router = express.Router();

const prisma = require('../config/database');
const { authenticate } = require('../middleware/authenticate');
const { createRateLimiter } = require('../middleware/rateLimiter');
const aiService = require('../services/ai');
const tokenTracker = require('../services/tokenTracker');
const logger = require('../utils/logger');

// All chat routes require authentication
router.use(authenticate);

// Rate limit chat requests
const chatLimiter = createRateLimiter();
router.use(chatLimiter);

/**
 * POST /api/chat
 * Send a message and get AI streaming response via SSE
 */
router.post('/', async (req, res, next) => {
  try {
    const { message, sessionId } = req.body;

    if (!message || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        error: 'Message is required.',
      });
    }

    // Check if AI is available
    if (!aiService.isAvailable()) {
      return res.status(503).json({
        success: false,
        error: 'AI service is not configured. Please set up an API key.',
      });
    }

    // Get or create session
    let session;
    if (sessionId) {
      session = await prisma.chatSession.findFirst({
        where: { id: sessionId, userId: req.user.id },
        include: { messages: { orderBy: { createdAt: 'asc' }, take: 50 } },
      });

      if (!session) {
        return res.status(404).json({
          success: false,
          error: 'Chat session not found.',
        });
      }
    } else {
      session = await prisma.chatSession.create({
        data: {
          userId: req.user.id,
          title: message.substring(0, 50),
        },
        include: { messages: true },
      });
    }

    // Save user message
    await prisma.message.create({
      data: {
        role: 'user',
        content: message,
        sessionId: session.id,
      },
    });

    // Build message history for AI
    const messages = [
      {
        role: 'system',
        content: 'You are a helpful AI assistant. Be concise, accurate, and friendly. Format your responses using markdown when appropriate.',
      },
      ...session.messages.map(m => ({ role: m.role, content: m.content })),
      { role: 'user', content: message },
    ];

    // Set up SSE headers
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      'Connection': 'keep-alive',
      'X-Session-ID': session.id,
    });

    // Send session ID as first event
    res.write(`data: ${JSON.stringify({ sessionId: session.id, type: 'session' })}\n\n`);

    // Stream AI response
    const result = await aiService.streamChat(messages, res);

    // Save AI response to DB
    await prisma.message.create({
      data: {
        role: 'assistant',
        content: result.content,
        tokens: result.tokens,
        sessionId: session.id,
      },
    });

    // Track token usage
    await tokenTracker.trackUsage(
      req.user.id,
      result.tokens,
      result.provider,
      result.model
    );

    // Send completion event
    res.write(`data: ${JSON.stringify({ done: true, tokens: result.tokens })}\n\n`);
    res.end();

    logger.info(`Chat response: ${result.tokens} tokens (${result.provider}) for user ${req.user.id}`);
  } catch (err) {
    logger.error('Chat error:', err);

    // If headers already sent (streaming started), send error as SSE
    if (res.headersSent) {
      res.write(`data: ${JSON.stringify({ error: 'AI service error. Please try again.', done: true })}\n\n`);
      res.end();
    } else {
      next(err);
    }
  }
});

/**
 * GET /api/chat/sessions
 * Get all chat sessions for the current user
 */
router.get('/sessions', async (req, res, next) => {
  try {
    const sessions = await prisma.chatSession.findMany({
      where: { userId: req.user.id },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { messages: true } },
      },
    });

    res.json({
      success: true,
      data: sessions,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/chat/sessions/:id
 * Get messages for a specific session
 */
router.get('/sessions/:id', async (req, res, next) => {
  try {
    const session = await prisma.chatSession.findFirst({
      where: { id: req.params.id, userId: req.user.id },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found.',
      });
    }

    res.json({
      success: true,
      data: session,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * DELETE /api/chat/sessions/:id
 * Delete a chat session
 */
router.delete('/sessions/:id', async (req, res, next) => {
  try {
    const session = await prisma.chatSession.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });

    if (!session) {
      return res.status(404).json({
        success: false,
        error: 'Session not found.',
      });
    }

    await prisma.chatSession.delete({ where: { id: session.id } });

    res.json({
      success: true,
      message: 'Session deleted.',
    });
  } catch (err) {
    next(err);
  }
});

/**
 * GET /api/chat/usage
 * Get token usage stats for the current user
 */
router.get('/usage', async (req, res, next) => {
  try {
    const usage = await tokenTracker.getUsage(req.user.id);
    const breakdown = await tokenTracker.getDailyUsage(req.user.id);

    res.json({
      success: true,
      data: {
        ...usage,
        breakdown,
        tier: req.user.tier,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
