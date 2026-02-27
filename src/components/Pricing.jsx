const FEATURES = [
  '24/7 active AI agent',
  'Deploy in under 1 minute',
  'Telegram integration',
  'Browser control & file access',
  'Persistent memory that learns you',
  '$15 AI credits included monthly',
]

export default function Pricing() {
  return (
    <section style={{ position: 'relative', zIndex: 10, padding: '100px 16px' }}>
      <div className="fade-up" style={{ textAlign: 'center', marginBottom: 48 }}>
        <h2 style={{
          fontSize: 'clamp(2rem, 5vw, 3.2rem)', fontWeight: 800, marginBottom: 10,
          background: 'linear-gradient(135deg,#fff 40%,#93c5fd)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text',
        }}>Simple pricing</h2>
        <p style={{ color: '#6b7280', fontSize: 18 }}>One plan. Everything included.</p>
      </div>

      <div className="fade-up hover-card hover-pricing" style={{
        maxWidth: 440, margin: '0 auto',
        background: 'rgba(10,10,22,0.85)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 24, padding: '44px 40px', textAlign: 'center',
        boxShadow: '0 4px 80px rgba(0,0,0,0.5)',
        transition: 'transform .2s ease, box-shadow .2s ease, border-color .2s ease',
      }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 24,
          background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)',
          borderRadius: 999, padding: '5px 14px',
        }}>
          <span className="dot-pulse" style={{ width: 6, height: 6, borderRadius: '50%', background: '#60a5fa', display: 'inline-block' }}/>
          <span style={{ color: '#60a5fa', fontSize: 12, fontWeight: 500 }}>11 servers left</span>
        </div>

        <div style={{ fontSize: 72, fontWeight: 800, color: '#fff', lineHeight: 1 }}>$32</div>
        <div style={{ color: '#6b7280', marginTop: 4, marginBottom: 4 }}>per month</div>
        <div style={{ color: '#60a5fa', fontSize: 14, fontWeight: 500, marginBottom: 32 }}>
          Includes $15 in AI credits refreshed monthly
        </div>

        <ul style={{ textAlign: 'left', listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
          {FEATURES.map((f, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, color: '#d1d5db', fontSize: 14 }}>
              <svg width="18" height="18" fill="none" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
                <circle cx="12" cy="12" r="11" fill="rgba(59,130,246,0.15)" stroke="rgba(59,130,246,0.4)" strokeWidth="1"/>
                <path d="M8 12l3 3 5-5" stroke="#60a5fa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              {f}
            </li>
          ))}
        </ul>

        <button className="hover-btn" style={{
          width: '100%', padding: '16px', borderRadius: 14, fontSize: 16, fontWeight: 700,
          background: 'linear-gradient(135deg,#1e40af,#3b82f6)',
          border: '1px solid rgba(59,130,246,0.4)',
          color: '#fff', cursor: 'pointer',
          boxShadow: '0 0 30px rgba(59,130,246,0.4)',
        }}>
          Get Started Now →
        </button>
        <p style={{ color: '#374151', fontSize: 12, marginTop: 12 }}>Cancel anytime. No hidden fees.</p>
      </div>
    </section>
  )
}
