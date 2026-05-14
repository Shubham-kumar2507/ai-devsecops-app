'use client';

import { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';
import RateLimitBadge from '@/components/RateLimitBadge';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  tokens?: number;
}

interface Session {
  id: string;
  title: string;
  updatedAt: string;
  _count: { messages: number };
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [rateLimit, setRateLimit] = useState({ remaining: 20, total: 20, tier: 'FREE' });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, []);

  const getToken = () => localStorage.getItem('accessToken');
  const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000';

  const loadSessions = async () => {
    try {
      const token = getToken();
      if (!token) return;

      const res = await fetch(`${backendUrl}/api/chat/sessions`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setSessions(data.data || []);
      }
    } catch (err) {
      console.error('Failed to load sessions:', err);
    }
  };

  const loadSession = async (sessionId: string) => {
    try {
      const token = getToken();
      if (!token) return;

      const res = await fetch(`${backendUrl}/api/chat/sessions/${sessionId}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (res.ok) {
        const data = await res.json();
        setMessages(data.data.messages.map((m: any) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          timestamp: new Date(m.createdAt),
          tokens: m.tokens,
        })));
        setCurrentSessionId(sessionId);
      }
    } catch (err) {
      console.error('Failed to load session:', err);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentSessionId(null);
  };

  const handleSend = async (message: string) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: message,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    setIsStreaming(true);

    // Add placeholder for AI response
    const aiMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: aiMsgId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
    }]);

    try {
      const token = getToken();
      const res = await fetch(`${backendUrl}/api/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          message,
          sessionId: currentSessionId,
        }),
      });

      // Update rate limit from headers
      const remaining = parseInt(res.headers.get('ratelimit-remaining') || '20');
      const limit = parseInt(res.headers.get('ratelimit-limit') || '20');
      setRateLimit(prev => ({ ...prev, remaining, total: limit }));

      if (!res.ok) {
        const errorData = await res.json();
        setMessages(prev => prev.map(m =>
          m.id === aiMsgId
            ? { ...m, content: `Error: ${errorData.error || 'Failed to get response'}` }
            : m
        ));
        setIsStreaming(false);
        return;
      }

      // Read SSE stream
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();

      if (reader) {
        let fullContent = '';
        let tokens = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const chunk = decoder.decode(value);
          const lines = chunk.split('\n');

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));

                if (data.type === 'session' && data.sessionId) {
                  setCurrentSessionId(data.sessionId);
                } else if (data.done) {
                  tokens = data.tokens || 0;
                } else if (data.content) {
                  fullContent += data.content;
                  setMessages(prev => prev.map(m =>
                    m.id === aiMsgId ? { ...m, content: fullContent } : m
                  ));
                } else if (data.error) {
                  fullContent = `Error: ${data.error}`;
                  setMessages(prev => prev.map(m =>
                    m.id === aiMsgId ? { ...m, content: fullContent } : m
                  ));
                }
              } catch (e) {
                // Skip malformed JSON
              }
            }
          }
        }

        // Final update with token count
        setMessages(prev => prev.map(m =>
          m.id === aiMsgId ? { ...m, content: fullContent, tokens } : m
        ));
      }
    } catch (err) {
      setMessages(prev => prev.map(m =>
        m.id === (Date.now() + 1).toString()
          ? { ...m, content: 'Failed to connect to AI service. Please check your connection.' }
          : m
      ));
    } finally {
      setIsStreaming(false);
      loadSessions();
    }
  };

  return (
    <div style={{
      display: 'flex',
      height: '100vh',
      overflow: 'hidden',
      background: 'var(--bg-primary)',
    }}>
      {/* Sidebar */}
      <aside style={{
        width: sidebarOpen ? '280px' : '0',
        borderRight: '1px solid var(--border-subtle)',
        background: 'var(--bg-secondary)',
        display: 'flex',
        flexDirection: 'column',
        transition: 'width 0.3s var(--ease-spring)',
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        {/* Sidebar Header */}
        <div style={{
          padding: '16px',
          borderBottom: '1px solid var(--border-subtle)',
        }}>
          <button
            onClick={handleNewChat}
            className="btn btn-secondary"
            id="new-chat-btn"
            style={{ width: '100%', justifyContent: 'center' }}
          >
            ✨ New Chat
          </button>
        </div>

        {/* Session List */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '8px',
        }}>
          {sessions.map((session) => (
            <button
              key={session.id}
              onClick={() => loadSession(session.id)}
              style={{
                width: '100%',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: currentSessionId === session.id ? 'var(--bg-glass-hover)' : 'transparent',
                border: currentSessionId === session.id ? '1px solid var(--border-accent)' : '1px solid transparent',
                color: 'var(--text-secondary)',
                fontSize: '13px',
                textAlign: 'left',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                marginBottom: '2px',
                display: 'block',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                fontFamily: 'var(--font-sans)',
              }}
            >
              💬 {session.title}
            </button>
          ))}

          {sessions.length === 0 && (
            <div style={{
              padding: '24px 16px',
              textAlign: 'center',
              color: 'var(--text-muted)',
              fontSize: '13px',
            }}>
              No conversations yet.<br />Start a new chat!
            </div>
          )}
        </div>

        {/* Sidebar Footer */}
        <div style={{
          padding: '12px 16px',
          borderTop: '1px solid var(--border-subtle)',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
        }}>
          <Link href="/billing" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            color: 'var(--text-muted)',
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            transition: 'background 0.15s',
          }}>
            💎 Upgrade Plan
          </Link>
          <Link href="/" style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            fontSize: '13px',
            color: 'var(--text-muted)',
            padding: '8px 12px',
            borderRadius: 'var(--radius-sm)',
            transition: 'background 0.15s',
          }}>
            🏠 Home
          </Link>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
      }}>
        {/* Chat Header */}
        <header style={{
          padding: '12px 20px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(10, 10, 15, 0.6)',
          backdropFilter: 'blur(20px)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              style={{
                background: 'none',
                border: 'none',
                color: 'var(--text-secondary)',
                fontSize: '18px',
                cursor: 'pointer',
                padding: '4px',
              }}
              id="toggle-sidebar"
            >
              ☰
            </button>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>🧠</span>
              <span style={{ fontWeight: 700, fontSize: '15px' }}>
                <span className="gradient-text">Neural</span>Chat
              </span>
            </div>
          </div>

          <RateLimitBadge
            remaining={rateLimit.remaining}
            total={rateLimit.total}
            tier={rateLimit.tier}
          />
        </header>

        {/* Messages */}
        <div style={{
          flex: 1,
          overflowY: 'auto',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}>
          {messages.length === 0 && (
            <div style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '16px',
              color: 'var(--text-muted)',
            }}>
              <div style={{
                width: '72px',
                height: '72px',
                borderRadius: '20px',
                background: 'var(--gradient-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '36px',
                boxShadow: 'var(--shadow-glow)',
              }}>
                🤖
              </div>
              <h2 style={{ fontSize: '22px', fontWeight: 700, color: 'var(--text-primary)' }}>
                How can I help you today?
              </h2>
              <p style={{ fontSize: '14px', maxWidth: '400px', textAlign: 'center', lineHeight: 1.7 }}>
                Ask me anything — from code reviews to creative writing. 
                Powered by GPT-4o and Gemini 2.0.
              </p>
              
              {/* Quick prompts */}
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '10px',
                marginTop: '16px',
                maxWidth: '500px',
                width: '100%',
              }}>
                {[
                  '💻 Explain Docker multi-stage builds',
                  '🔐 Best practices for JWT auth',
                  '☸️ K8s canary deployment strategy',
                  '📊 Set up Prometheus monitoring',
                ].map((prompt) => (
                  <button
                    key={prompt}
                    onClick={() => handleSend(prompt.slice(2).trim())}
                    style={{
                      padding: '14px 16px',
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--bg-glass)',
                      border: '1px solid var(--border-subtle)',
                      color: 'var(--text-secondary)',
                      fontSize: '13px',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      fontFamily: 'var(--font-sans)',
                    }}
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((msg, i) => (
            <ChatMessage
              key={msg.id}
              role={msg.role}
              content={msg.content}
              timestamp={msg.timestamp}
              tokens={msg.tokens}
              isStreaming={isStreaming && i === messages.length - 1 && msg.role === 'assistant'}
            />
          ))}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <ChatInput
          onSend={handleSend}
          loading={isStreaming}
        />
      </main>
    </div>
  );
}
