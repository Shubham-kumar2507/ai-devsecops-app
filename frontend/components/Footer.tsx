import Link from 'next/link';

export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid var(--border-subtle)',
      padding: '48px 24px',
      marginTop: 'auto',
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '40px',
      }}>
        {/* Brand */}
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              borderRadius: '8px',
              background: 'var(--gradient-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
            }}>🧠</div>
            <span style={{ fontSize: '18px', fontWeight: 700 }}>
              <span className="gradient-text">Neural</span>Chat
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '13px', lineHeight: 1.7 }}>
            AI-powered conversations with enterprise-grade security. 
            Built with DevSecOps best practices.
          </p>
        </div>

        {/* Product */}
        <div>
          <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>
            Product
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <Link href="/chat" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>AI Chat</Link>
            <Link href="/billing" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Pricing</Link>
            <Link href="#features" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Features</Link>
            <Link href="#security" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Security</Link>
          </div>
        </div>

        {/* DevOps */}
        <div>
          <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>
            DevOps
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>CI/CD Pipeline</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Container Security</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Kubernetes</span>
            <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Monitoring</span>
          </div>
        </div>

        {/* Connect */}
        <div>
          <h4 style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '16px' }}>
            Connect
          </h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <a href="https://github.com/Shubham-kumar2507/ai-devsecops-app" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>GitHub</a>
            <a href="#" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Documentation</a>
            <a href="#" style={{ color: 'var(--text-muted)', fontSize: '14px' }}>API Reference</a>
          </div>
        </div>
      </div>

      {/* Bottom */}
      <div style={{
        maxWidth: '1200px',
        margin: '40px auto 0',
        paddingTop: '24px',
        borderTop: '1px solid var(--border-subtle)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '16px',
      }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
          © {new Date().getFullYear()} NeuralChat AI. Built with ❤️ by Shubham Kumar
        </p>
        <div style={{ display: 'flex', gap: '20px' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Privacy</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Terms</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Status</span>
        </div>
      </div>
    </footer>
  );
}
