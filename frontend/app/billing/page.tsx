'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import PricingCard from './components/PricingCard';

export default function BillingPage() {
  const [loading, setLoading] = useState(false);

  const handleSelectPlan = async (plan: string) => {
    if (plan === 'free') { window.location.href = '/auth/register'; return; }
    const token = localStorage.getItem('accessToken');
    if (!token) { window.location.href = '/auth/login'; return; }
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000'}/api/billing/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ priceId: 'price_pro' }),
      });
      const data = await res.json();
      if (data.data?.url) window.location.href = data.data.url;
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  return (
    <>
      <Navbar />
      <section style={{ padding: '140px 24px 80px', textAlign: 'center', position: 'relative', zIndex: 1 }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <h1 style={{ fontSize: 'clamp(32px, 5vw, 48px)', fontWeight: 900, letterSpacing: '-1.5px', marginBottom: '16px' }}>
            Simple, transparent <span className="gradient-text">pricing</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '17px', maxWidth: '500px', margin: '0 auto 60px' }}>
            Start free, upgrade when you need more power.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px', maxWidth: '780px', margin: '0 auto' }}>
            <PricingCard name="Free" price="$0" period="month" description="Perfect for trying out AI chat"
              features={['20 messages per minute', 'GPT-4o & Gemini access', 'Chat history (7 days)', 'Community support']}
              ctaText="Get Started Free" onSelect={() => handleSelectPlan('free')} />
            <PricingCard name="Pro" price="$19" period="month" description="For power users and teams" highlighted badge="Most Popular"
              features={['100 messages per minute', 'Priority AI access', 'Unlimited chat history', 'Token usage analytics', 'Priority support', 'API access']}
              ctaText={loading ? 'Loading...' : 'Upgrade to Pro'} onSelect={() => handleSelectPlan('pro')} />
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
}
