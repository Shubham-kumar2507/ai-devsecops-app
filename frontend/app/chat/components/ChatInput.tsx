'use client';

import { useState, useRef, useEffect } from 'react';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  loading?: boolean;
}

export default function ChatInput({ onSend, disabled, loading }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize textarea
  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = Math.min(textareaRef.current.scrollHeight, 150) + 'px';
    }
  }, [message]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled && !loading) {
      onSend(message.trim());
      setMessage('');
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{
      display: 'flex',
      gap: '12px',
      alignItems: 'flex-end',
      padding: '20px 24px',
      borderTop: '1px solid var(--border-subtle)',
      background: 'rgba(10, 10, 15, 0.6)',
      backdropFilter: 'blur(20px)',
    }}>
      <div style={{
        flex: 1,
        position: 'relative',
      }}>
        <textarea
          ref={textareaRef}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={loading ? 'AI is thinking...' : 'Type your message... (Shift+Enter for new line)'}
          disabled={disabled || loading}
          id="chat-input"
          rows={1}
          style={{
            width: '100%',
            padding: '14px 18px',
            fontFamily: 'var(--font-sans)',
            fontSize: '14px',
            color: 'var(--text-primary)',
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-subtle)',
            borderRadius: 'var(--radius-lg)',
            outline: 'none',
            resize: 'none',
            transition: 'all 0.25s ease',
            lineHeight: 1.5,
            maxHeight: '150px',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = 'var(--purple-500)';
            e.currentTarget.style.boxShadow = '0 0 0 3px rgba(139, 92, 246, 0.15)';
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = 'var(--border-subtle)';
            e.currentTarget.style.boxShadow = 'none';
          }}
        />
      </div>

      <button
        type="submit"
        disabled={!message.trim() || disabled || loading}
        id="chat-send-btn"
        style={{
          width: '48px',
          height: '48px',
          borderRadius: 'var(--radius-md)',
          background: message.trim() && !loading
            ? 'var(--gradient-primary)'
            : 'var(--bg-glass)',
          border: message.trim() && !loading
            ? 'none'
            : '1px solid var(--border-subtle)',
          color: message.trim() && !loading ? 'white' : 'var(--text-muted)',
          fontSize: '18px',
          cursor: message.trim() && !loading ? 'pointer' : 'not-allowed',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.25s ease',
          flexShrink: 0,
          boxShadow: message.trim() && !loading
            ? '0 4px 20px rgba(139, 92, 246, 0.3)'
            : 'none',
        }}
      >
        {loading ? (
          <span style={{
            width: '18px',
            height: '18px',
            border: '2px solid var(--text-muted)',
            borderTopColor: 'var(--purple-500)',
            borderRadius: '50%',
            animation: 'spin 0.6s linear infinite',
          }} />
        ) : '➤'}
      </button>

      <style jsx>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
        textarea::placeholder {
          color: var(--text-muted);
        }
      `}</style>
    </form>
  );
}
