const WITHOUT = [
  'Spin up a VPS and SSH in',
  'Install Node, npm, and dependencies',
  'Set up the agent environment',
  'Configure your LLM API key',
  'Pair your Telegram bot manually',
  'Monitor uptime manually',
]

const WITH = [
  'Paste your Telegram bot token',
  'Click deploy',
  'Done — your agent is live',
]

export default function ComparisonSection() {
  return (
    <section className="fade-up" style={{
      position: 'relative', zIndex: 10,
      padding: '100px 24px',
      maxWidth: 1060, margin: '0 auto',
    }}>
      {/* Heading */}
      <div style={{ textAlign: 'center', marginBottom: 64 }}>
        <h2 style={{
          fontSize: 'clamp(2rem, 4.5vw, 3rem)',
          fontWeight: 800, color: '#fff',
          letterSpacing: '-0.02em', marginBottom: 12,
        }}>
          Traditional Method vs{' '}
          <span style={{
            background: 'linear-gradient(90deg,#3b82f6,#93c5fd)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>AgentFlow</span>
        </h2>
        <p style={{ color: '#4b5563', fontSize: 18 }}>
          Why spend hours when you can deploy in seconds?
        </p>
      </div>

      {/* Cards */}
      <div className="comparison-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

        {/* ── LEFT: Without AgentFlow ── */}
        <div className="hover-card hover-card-red" style={{
          background: '#0d0d18',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 20,
          padding: '36px 40px',
          display: 'flex', flexDirection: 'column',
        }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
            <span style={{
              width: 9, height: 9, borderRadius: '50%',
              background: '#ef4444', display: 'inline-block', flexShrink: 0,
            }}/>
            <span style={{
              color: '#ef4444', fontSize: 12, fontWeight: 600,
              fontFamily: 'monospace', letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}>WITHOUT AGENTFLOW</span>
          </div>

          {/* Steps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1 }}>
            {WITHOUT.map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* X icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M18 6L6 18M6 6l12 12" stroke="#ef4444" strokeWidth="2.5" strokeLinecap="round"/>
                </svg>
                <span style={{ color: '#6b7280', fontSize: 15 }}>{step}</span>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '32px 0' }}/>

          {/* Time */}
          <div>
            <p style={{
              color: '#4b5563', fontSize: 12, fontFamily: 'monospace',
              letterSpacing: '0.08em', marginBottom: 8,
            }}>Average deploy time</p>
            <p style={{ color: '#ef4444', fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
              ~60 minutes
            </p>
          </div>
        </div>

        {/* ── RIGHT: With AgentFlow ── */}
        <div className="hover-card hover-card-blue" style={{
          background: '#0d0d18',
          border: '1px solid rgba(59,130,246,0.3)',
          borderRadius: 20,
          padding: '36px 40px',
          display: 'flex', flexDirection: 'column',
          boxShadow: '0 0 40px rgba(59,130,246,0.07)',
        }}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 36 }}>
            <span style={{
              width: 9, height: 9, borderRadius: '50%',
              background: '#38bdf8', display: 'inline-block', flexShrink: 0,
            }}/>
            <span style={{
              color: '#38bdf8', fontSize: 12, fontWeight: 600,
              fontFamily: 'monospace', letterSpacing: '0.1em',
              textTransform: 'uppercase',
            }}>WITH AGENTFLOW</span>
          </div>

          {/* Steps */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 22, flex: 1 }}>
            {WITH.map((step, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                {/* Check icon */}
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" style={{ flexShrink: 0 }}>
                  <path d="M20 6L9 17l-5-5" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                <span style={{ color: '#d1d5db', fontSize: 15 }}>{step}</span>
              </div>
            ))}
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.07)', margin: '32px 0' }}/>

          {/* Time */}
          <div>
            <p style={{
              color: '#4b5563', fontSize: 12, fontFamily: 'monospace',
              letterSpacing: '0.08em', marginBottom: 8,
            }}>Average deploy time</p>
            <p style={{ color: '#38bdf8', fontSize: 44, fontWeight: 800, letterSpacing: '-0.02em', margin: 0 }}>
              2–4 minutes
            </p>
          </div>
        </div>

      </div>
    </section>
  )
}
