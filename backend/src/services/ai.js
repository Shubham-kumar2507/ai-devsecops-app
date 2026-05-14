// ─── AI Service (OpenAI + Gemini Dual Provider) ─────────────
const OpenAI = require('openai');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');
const logger = require('../utils/logger');
const { Counter } = require('prom-client');

// Prometheus metric for AI requests
const aiRequestsTotal = new Counter({
  name: 'ai_app_ai_requests_total',
  help: 'Total AI API requests',
  labelNames: ['provider', 'model', 'status'],
});

// ─── OpenAI Client ──────────────────────────────────────────
let openai = null;
if (config.openaiApiKey && config.openaiApiKey !== 'sk-placeholder') {
  openai = new OpenAI({ apiKey: config.openaiApiKey });
}

// ─── Gemini Client ──────────────────────────────────────────
let gemini = null;
let geminiModel = null;
if (config.geminiApiKey && config.geminiApiKey !== 'placeholder') {
  gemini = new GoogleGenerativeAI(config.geminiApiKey);
  geminiModel = gemini.getGenerativeModel({ model: 'gemini-2.0-flash' });
}

/**
 * Stream a chat completion from OpenAI
 */
async function streamOpenAI(messages, res) {
  if (!openai) {
    throw new Error('OpenAI is not configured. Set OPENAI_API_KEY.');
  }

  const stream = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: messages.map(m => ({ role: m.role, content: m.content })),
    stream: true,
    max_tokens: 2048,
    temperature: 0.7,
  });

  let fullResponse = '';
  let totalTokens = 0;

  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content || '';
    if (content) {
      fullResponse += content;
      // Send SSE event
      res.write(`data: ${JSON.stringify({ content, done: false })}\n\n`);
    }

    // Track tokens from usage if available
    if (chunk.usage) {
      totalTokens = chunk.usage.total_tokens;
    }
  }

  // Estimate tokens if not provided
  if (totalTokens === 0) {
    totalTokens = Math.ceil(fullResponse.length / 4);
  }

  aiRequestsTotal.inc({ provider: 'openai', model: 'gpt-4o', status: 'success' });

  return { content: fullResponse, tokens: totalTokens, provider: 'openai', model: 'gpt-4o' };
}

/**
 * Stream a chat completion from Google Gemini
 */
async function streamGemini(messages, res) {
  if (!geminiModel) {
    throw new Error('Gemini is not configured. Set GEMINI_API_KEY.');
  }

  // Convert messages to Gemini format
  const history = messages
    .filter(m => m.role !== 'system')
    .map(m => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

  // Extract the last user message
  const lastMessage = history.pop();
  
  const chat = geminiModel.startChat({
    history: history,
    generationConfig: {
      maxOutputTokens: 2048,
      temperature: 0.7,
    },
  });

  const result = await chat.sendMessageStream(lastMessage.parts[0].text);

  let fullResponse = '';

  for await (const chunk of result.stream) {
    const content = chunk.text();
    if (content) {
      fullResponse += content;
      res.write(`data: ${JSON.stringify({ content, done: false })}\n\n`);
    }
  }

  // Estimate tokens (Gemini doesn't always provide exact count in stream)
  const totalTokens = Math.ceil(fullResponse.length / 4);

  aiRequestsTotal.inc({ provider: 'gemini', model: 'gemini-2.0-flash', status: 'success' });

  return { content: fullResponse, tokens: totalTokens, provider: 'gemini', model: 'gemini-2.0-flash' };
}

/**
 * Non-streaming completion (for summaries, titles, etc.)
 */
async function generateCompletion(prompt, provider = null) {
  const useProvider = provider || config.aiProvider;

  if (useProvider === 'openai' && openai) {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 256,
    });
    return response.choices[0].message.content;
  }

  if (geminiModel) {
    const result = await geminiModel.generateContent(prompt);
    return result.response.text();
  }

  // Fallback response when no AI provider is configured
  return 'AI service is not configured. Please set up an API key.';
}

/**
 * Stream chat based on configured provider
 */
async function streamChat(messages, res) {
  const provider = config.aiProvider;

  try {
    if (provider === 'openai') {
      return await streamOpenAI(messages, res);
    } else {
      return await streamGemini(messages, res);
    }
  } catch (err) {
    aiRequestsTotal.inc({ provider, model: 'unknown', status: 'error' });
    logger.error(`AI stream error (${provider}):`, err);

    // Try fallback provider
    try {
      if (provider === 'openai' && geminiModel) {
        logger.info('Falling back to Gemini...');
        return await streamGemini(messages, res);
      } else if (provider === 'gemini' && openai) {
        logger.info('Falling back to OpenAI...');
        return await streamOpenAI(messages, res);
      }
    } catch (fallbackErr) {
      logger.error('Fallback AI also failed:', fallbackErr);
    }

    throw err;
  }
}

/**
 * Check if AI service is available
 */
function isAvailable() {
  return !!(openai || geminiModel);
}

module.exports = {
  streamChat,
  streamOpenAI,
  streamGemini,
  generateCompletion,
  isAvailable,
};
