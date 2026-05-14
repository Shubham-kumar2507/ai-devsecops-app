'use client';

interface PricingCardProps {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  highlighted?: boolean;
  ctaText: string;
  onSelect: () => void;
  badge?: string;
}

export default function PricingCard({
  name, price, period, description, features, highlighted, ctaText, onSelect, badge
}: PricingCardProps) {
  return (
    <div
      className="glass-card"
      style={{
        padding: '36px',
        position: 'relative',
        background: highlighted
          ? 'linear-gradient(135deg, rgba(139, 92, 246, 0.12), rgba(6, 182, 212, 0.06))'
          : 'var(--bg-card)',
        borderColor: highlighted ? 'rgba(139, 92, 246, 0.3)' : 'var(--border-subtle)',
        boxShadow: highlighted ? 'var(--shadow-glow)' : 'none',
        overflow: 'hidden',
      }}
    >
      {/* Badge */}
      {badge && (
        <div style={{
          position: 'absolute',
          top: '16px',
          right: '16px',
          padding: '4px 12px',
          borderRadius: 'var(--radius-full)',
          background: 'var(--gradient-primary)',
          fontSize: '11px',
          fontWeight: 700,
          color: 'white',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
        }}>
          {badge}
        </div>
      )}

      {/* Plan name */}
      <h3 style={{
        fontSize: '18px',
        fontWeight: 700,
        marginBottom: '8px',
        color: highlighted ? 'var(--purple-500)' : 'var(--text-primary)',
      }}>
        {name}
      </h3>

      <p style={{ color: 'var(--text-muted)', fontSize: '13px', marginBottom: '24px' }}>
        {description}
      </p>

      {/* Price */}
      <div style={{ marginBottom: '28px' }}>
        <span style={{ fontSize: '42px', fontWeight: 900, letterSpacing: '-2px' }}>
          {price}
        </span>
        <span style={{ color: 'var(--text-muted)', fontSize: '14px', marginLeft: '4px' }}>
          /{period}
        </span>
      </div>

      {/* CTA */}
      <button
        onClick={onSelect}
        className={highlighted ? 'btn btn-primary' : 'btn btn-secondary'}
        style={{ width: '100%', marginBottom: '28px' }}
      >
        {ctaText}
      </button>

      {/* Features */}
      <ul style={{
        listStyle: 'none',
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
      }}>
        {features.map((feature, i) => (
          <li key={i} style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '10px',
            fontSize: '13px',
            color: 'var(--text-secondary)',
            lineHeight: 1.5,
          }}>
            <span style={{
              color: highlighted ? 'var(--purple-500)' : 'var(--emerald-400)',
              fontSize: '14px',
              marginTop: '1px',
            }}>✓</span>
            {feature}
          </li>
        ))}
      </ul>
    </div>
  );
}
