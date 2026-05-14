'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      zIndex: 100,
      padding: '0 24px',
      transition: 'all 0.3s cubic-bezier(0.19, 1, 0.22, 1)',
      background: scrolled ? 'rgba(10, 10, 15, 0.85)' : 'transparent',
      backdropFilter: scrolled ? 'blur(20px)' : 'none',
      borderBottom: scrolled ? '1px solid rgba(255,255,255,0.06)' : '1px solid transparent',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: '72px',
      }}>
        {/* Logo */}
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <div style={{
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            background: 'var(--gradient-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '18px',
            boxShadow: '0 0 20px rgba(139, 92, 246, 0.3)',
          }}>
            🧠
          </div>
          <span style={{
            fontSize: '20px',
            fontWeight: 800,
            letterSpacing: '-0.5px',
          }}>
            <span className="gradient-text">Neural</span>
            <span style={{ color: 'var(--text-primary)' }}>Chat</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '32px',
        }} className="desktop-nav">
          <Link href="/chat" style={{
            color: 'var(--text-secondary)',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'color 0.2s',
          }}>
            Chat
          </Link>
          <Link href="/billing" style={{
            color: 'var(--text-secondary)',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'color 0.2s',
          }}>
            Pricing
          </Link>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Link href="/auth/login" className="btn btn-secondary btn-sm">
              Sign In
            </Link>
            <Link href="/auth/register" className="btn btn-primary btn-sm">
              Get Started
            </Link>
          </div>
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          style={{
            display: 'none',
            background: 'none',
            border: 'none',
            color: 'var(--text-primary)',
            fontSize: '24px',
            cursor: 'pointer',
            padding: '4px',
          }}
          className="mobile-menu-btn"
          id="mobile-menu-toggle"
        >
          {menuOpen ? '✕' : '☰'}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div style={{
          padding: '16px 24px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          borderTop: '1px solid var(--border-subtle)',
          animation: 'fadeIn 0.3s ease forwards',
        }} className="mobile-menu">
          <Link href="/chat" style={{ color: 'var(--text-secondary)', fontSize: '16px', fontWeight: 500 }}>Chat</Link>
          <Link href="/billing" style={{ color: 'var(--text-secondary)', fontSize: '16px', fontWeight: 500 }}>Pricing</Link>
          <Link href="/auth/login" className="btn btn-secondary" style={{ textAlign: 'center' }}>Sign In</Link>
          <Link href="/auth/register" className="btn btn-primary" style={{ textAlign: 'center' }}>Get Started</Link>
        </div>
      )}

      <style jsx>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: block !important; }
        }
      `}</style>
    </nav>
  );
}
