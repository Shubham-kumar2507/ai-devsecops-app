'use client';

export default function RateLimitBadge({ remaining, total, tier }: { remaining: number; total: number; tier: string }) {
  const percentage = (remaining / total) * 100;
  const isLow = percentage < 20;
  const color = isLow ? 'var(--red-500)' : percentage < 50 ? 'var(--amber-500)' : 'var(--emerald-400)';

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '8px 14px',
      borderRadius: 'var(--radius-full)',
      background: 'var(--bg-glass)',
      border: '1px solid var(--border-subtle)',
      fontSize: '12px',
      fontWeight: 500,
    }}>
      {/* Progress ring */}
      <svg width="20" height="20" viewBox="0 0 20 20" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="10" cy="10" r="8" fill="none" stroke="var(--border-subtle)" strokeWidth="2" />
        <circle
          cx="10" cy="10" r="8" fill="none"
          stroke={color}
          strokeWidth="2"
          strokeDasharray={`${percentage * 0.5} 50`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 0.3s ease' }}
        />
      </svg>
      
      <span style={{ color: 'var(--text-secondary)' }}>
        <span style={{ color, fontWeight: 700 }}>{remaining}</span>/{total} req
      </span>
      
      <span className={tier === 'PRO' ? 'badge badge-pro' : 'badge badge-free'}>
        {tier}
      </span>
    </div>
  );
}
