'use client';

interface ChatMessageProps {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: Date;
  tokens?: number;
  isStreaming?: boolean;
}

export default function ChatMessage({ role, content, timestamp, tokens, isStreaming }: ChatMessageProps) {
  const isUser = role === 'user';

  return (
    <div
      className={isUser ? 'animate-slide-right' : 'animate-slide-left'}
      style={{
        display: 'flex',
        justifyContent: isUser ? 'flex-end' : 'flex-start',
        padding: '4px 0',
      }}
    >
      <div style={{
        maxWidth: '75%',
        display: 'flex',
        gap: '12px',
        flexDirection: isUser ? 'row-reverse' : 'row',
        alignItems: 'flex-start',
      }}>
        {/* Avatar */}
        <div style={{
          width: '34px',
          height: '34px',
          borderRadius: '10px',
          background: isUser
            ? 'linear-gradient(135deg, #8b5cf6, #ec4899)'
            : 'linear-gradient(135deg, #06b6d4, #10b981)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '16px',
          flexShrink: 0,
          boxShadow: isUser
            ? '0 0 15px rgba(139, 92, 246, 0.3)'
            : '0 0 15px rgba(6, 182, 212, 0.3)',
        }}>
          {isUser ? '👤' : '🤖'}
        </div>

        {/* Message bubble */}
        <div style={{
          padding: '14px 18px',
          borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
          background: isUser
            ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(236, 72, 153, 0.1))'
            : 'var(--bg-card)',
          border: `1px solid ${isUser ? 'rgba(139, 92, 246, 0.2)' : 'var(--border-subtle)'}`,
          backdropFilter: 'blur(10px)',
        }}>
          {/* Content */}
          <div style={{
            fontSize: '14px',
            lineHeight: 1.7,
            color: 'var(--text-primary)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
          }}>
            {content}
            {isStreaming && (
              <span style={{
                display: 'inline-flex',
                gap: '3px',
                marginLeft: '4px',
                verticalAlign: 'middle',
              }}>
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--cyan-400)', animation: 'typing-dots 1.4s infinite', animationDelay: '0s' }} />
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--cyan-400)', animation: 'typing-dots 1.4s infinite', animationDelay: '0.2s' }} />
                <span style={{ width: '4px', height: '4px', borderRadius: '50%', background: 'var(--cyan-400)', animation: 'typing-dots 1.4s infinite', animationDelay: '0.4s' }} />
              </span>
            )}
          </div>

          {/* Meta */}
          {(timestamp || tokens) && !isStreaming && (
            <div style={{
              display: 'flex',
              gap: '12px',
              marginTop: '8px',
              fontSize: '11px',
              color: 'var(--text-muted)',
            }}>
              {timestamp && <span>{new Date(timestamp).toLocaleTimeString()}</span>}
              {tokens && !isUser && <span>{tokens} tokens</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
