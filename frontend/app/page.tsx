import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';

const features = [
  {
    icon: '🤖',
    title: 'AI-Powered Chat',
    description: 'Streaming responses from GPT-4o & Gemini with real-time typing indicators and markdown rendering.',
    gradient: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15), rgba(139, 92, 246, 0.05))',
    borderColor: 'rgba(139, 92, 246, 0.2)',
  },
  {
    icon: '🔐',
    title: 'Enterprise Security',
    description: 'JWT auth, HashiCorp Vault secrets, OWASP ZAP scanning, and container-level CVE detection.',
    gradient: 'linear-gradient(135deg, rgba(6, 182, 212, 0.15), rgba(6, 182, 212, 0.05))',
    borderColor: 'rgba(6, 182, 212, 0.2)',
  },
  {
    icon: '⚡',
    title: 'Auto-Scaling K8s',
    description: 'Kubernetes deployment with HPA, canary releases, and 10% → 100% progressive rollouts.',
    gradient: 'linear-gradient(135deg, rgba(16, 185, 129, 0.15), rgba(16, 185, 129, 0.05))',
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  {
    icon: '🔄',
    title: 'CI/CD Pipeline',
    description: 'GitHub Actions with lint, test, security scan (Trivy + OWASP), build, and deploy stages.',
    gradient: 'linear-gradient(135deg, rgba(236, 72, 153, 0.15), rgba(236, 72, 153, 0.05))',
    borderColor: 'rgba(236, 72, 153, 0.2)',
  },
  {
    icon: '📊',
    title: 'Full Observability',
    description: 'Prometheus metrics, Grafana dashboards, Loki logs, and Alertmanager notifications.',
    gradient: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(245, 158, 11, 0.05))',
    borderColor: 'rgba(245, 158, 11, 0.2)',
  },
  {
    icon: '💳',
    title: 'Stripe Billing',
    description: 'Tiered subscriptions with usage tracking, customer portal, and webhook-driven tier upgrades.',
    gradient: 'linear-gradient(135deg, rgba(99, 102, 241, 0.15), rgba(99, 102, 241, 0.05))',
    borderColor: 'rgba(99, 102, 241, 0.2)',
  },
];

const techStack = [
  { name: 'Next.js 15', category: 'Frontend' },
  { name: 'React 19', category: 'Frontend' },
  { name: 'Node.js', category: 'Backend' },
  { name: 'Express', category: 'Backend' },
  { name: 'PostgreSQL', category: 'Database' },
  { name: 'Redis', category: 'Cache' },
  { name: 'Docker', category: 'DevOps' },
  { name: 'Kubernetes', category: 'DevOps' },
  { name: 'GitHub Actions', category: 'CI/CD' },
  { name: 'Trivy', category: 'Security' },
  { name: 'OWASP ZAP', category: 'Security' },
  { name: 'Prometheus', category: 'Monitoring' },
  { name: 'Grafana', category: 'Monitoring' },
  { name: 'Vault', category: 'Secrets' },
  { name: 'Stripe', category: 'Billing' },
  { name: 'Prisma', category: 'ORM' },
];

export default function HomePage() {
  return (
    <>
      <Navbar />
      
      {/* Hero Section */}
      <section style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 24px 80px',
        textAlign: 'center',
        position: 'relative',
      }}>
        {/* Animated orbs */}
        <div style={{
          position: 'absolute',
          width: '400px',
          height: '400px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(139, 92, 246, 0.15) 0%, transparent 70%)',
          top: '10%',
          left: '10%',
          filter: 'blur(60px)',
          animation: 'float 6s ease-in-out infinite',
        }} />
        <div style={{
          position: 'absolute',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(6, 182, 212, 0.12) 0%, transparent 70%)',
          bottom: '20%',
          right: '15%',
          filter: 'blur(60px)',
          animation: 'float 8s ease-in-out infinite reverse',
        }} />

        <div style={{ maxWidth: '800px', position: 'relative', zIndex: 1 }}>
          {/* Badge */}
          <div className="animate-fade-in" style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--bg-glass)',
            border: '1px solid var(--border-accent)',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            marginBottom: '28px',
          }}>
            <span style={{ fontSize: '14px' }}>✨</span>
            Powered by GPT-4o & Gemini 2.0
          </div>

          {/* Heading */}
          <h1 className="animate-fade-in-up delay-1" style={{
            fontSize: 'clamp(40px, 7vw, 72px)',
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: '-2px',
            marginBottom: '24px',
          }}>
            AI Conversations
            <br />
            <span className="gradient-text">Secured by DevOps</span>
          </h1>

          {/* Subtitle */}
          <p className="animate-fade-in-up delay-2" style={{
            fontSize: '18px',
            color: 'var(--text-secondary)',
            maxWidth: '600px',
            margin: '0 auto 40px',
            lineHeight: 1.7,
          }}>
            A production-grade AI chat platform built with enterprise security, 
            automated CI/CD, Kubernetes orchestration, and full observability stack.
          </p>

          {/* CTA Buttons */}
          <div className="animate-fade-in-up delay-3" style={{
            display: 'flex',
            gap: '16px',
            justifyContent: 'center',
            flexWrap: 'wrap',
          }}>
            <Link href="/chat" className="btn btn-primary btn-lg" id="hero-cta-chat">
              🚀 Start Chatting
            </Link>
            <a
              href="https://github.com/Shubham-kumar2507/ai-devsecops-app"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-lg"
              id="hero-cta-github"
            >
              ⭐ View on GitHub
            </a>
          </div>

          {/* Tech pills */}
          <div className="animate-fade-in-up delay-4" style={{
            marginTop: '48px',
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            gap: '8px',
          }}>
            {techStack.map((tech) => (
              <span key={tech.name} style={{
                padding: '5px 12px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--bg-glass)',
                border: '1px solid var(--border-subtle)',
                fontSize: '12px',
                color: 'var(--text-muted)',
                fontWeight: 500,
              }}>
                {tech.name}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" style={{ padding: '80px 24px', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <h2 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px', marginBottom: '16px' }}>
              Everything you need for
              <span className="gradient-text"> production AI</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px', maxWidth: '500px', margin: '0 auto' }}>
              From intelligent chat to enterprise security — every layer is built for scale.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
            gap: '20px',
          }}>
            {features.map((feature, i) => (
              <div
                key={feature.title}
                className="glass-card"
                style={{
                  padding: '32px',
                  background: feature.gradient,
                  borderColor: feature.borderColor,
                  animationDelay: `${i * 0.1}s`,
                }}
              >
                <div style={{
                  width: '48px',
                  height: '48px',
                  borderRadius: '12px',
                  background: 'var(--bg-glass)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '24px',
                  marginBottom: '20px',
                  border: `1px solid ${feature.borderColor}`,
                }}>
                  {feature.icon}
                </div>
                <h3 style={{ fontSize: '18px', fontWeight: 700, marginBottom: '10px' }}>
                  {feature.title}
                </h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: 1.7 }}>
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pipeline Visualization */}
      <section id="security" style={{ padding: '80px 24px', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2 style={{ fontSize: '36px', fontWeight: 800, letterSpacing: '-1px', marginBottom: '16px' }}>
              DevSecOps <span className="gradient-text-accent">Pipeline</span>
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
              Every commit triggers a full security-hardened deployment pipeline.
            </p>
          </div>

          <div style={{
            display: 'flex',
            gap: '2px',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}>
            {[
              { step: '01', label: 'Code Push', icon: '📤', color: '#8b5cf6' },
              { step: '02', label: 'Lint + Test', icon: '✅', color: '#06b6d4' },
              { step: '03', label: 'Security Scan', icon: '🛡️', color: '#ef4444' },
              { step: '04', label: 'Docker Build', icon: '🐳', color: '#10b981' },
              { step: '05', label: 'K8s Deploy', icon: '☸️', color: '#f59e0b' },
              { step: '06', label: 'Monitor', icon: '📊', color: '#ec4899' },
            ].map((item, i) => (
              <div key={item.step} style={{
                display: 'flex',
                alignItems: 'center',
              }}>
                <div className="glass-card" style={{
                  padding: '20px 24px',
                  textAlign: 'center',
                  minWidth: '130px',
                  borderColor: `${item.color}33`,
                  background: `linear-gradient(135deg, ${item.color}10, transparent)`,
                }}>
                  <div style={{ fontSize: '28px', marginBottom: '8px' }}>{item.icon}</div>
                  <div style={{ fontSize: '10px', color: item.color, fontWeight: 700, letterSpacing: '1px', marginBottom: '4px' }}>
                    STEP {item.step}
                  </div>
                  <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>
                    {item.label}
                  </div>
                </div>
                {i < 5 && (
                  <div style={{
                    width: '24px',
                    height: '2px',
                    background: 'var(--border-light)',
                    flexShrink: 0,
                  }} />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section style={{
        padding: '80px 24px',
        textAlign: 'center',
        position: 'relative',
        zIndex: 1,
      }}>
        <div className="glass-card" style={{
          maxWidth: '700px',
          margin: '0 auto',
          padding: '60px 40px',
          background: 'var(--gradient-glass)',
          borderColor: 'var(--border-accent)',
        }}>
          <h2 style={{ fontSize: '32px', fontWeight: 800, marginBottom: '16px' }}>
            Ready to <span className="gradient-text">get started?</span>
          </h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '16px' }}>
            Deploy your own AI-powered app with enterprise-grade DevSecOps in minutes.
          </p>
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link href="/auth/register" className="btn btn-primary btn-lg" id="cta-register">
              Create Free Account
            </Link>
            <Link href="/chat" className="btn btn-secondary btn-lg" id="cta-demo">
              Try Demo
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
}
