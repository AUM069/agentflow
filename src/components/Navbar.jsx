export default function Navbar() {
  return (
    <nav
      className="site-nav"
      style={{
        position: 'relative', zIndex: 10,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      {/* Brand — plain text, no logo box */}
      <span style={{ color: '#fff', fontSize: 17, fontWeight: 600, letterSpacing: '-0.01em' }}>
        AgentFlow<span style={{ color: '#6b7280', fontStyle: 'italic', fontWeight: 400 }}>.ai</span>
      </span>

      {/* Contact Support */}
      <a
        href="mailto:support@agentflow.ai"
        style={{
          display: 'flex', alignItems: 'center', gap: 9,
          color: '#d1d5db', fontSize: 16, fontWeight: 400,
          textDecoration: 'none', transition: 'color .15s',
        }}
        onMouseEnter={e => e.currentTarget.style.color = '#fff'}
        onMouseLeave={e => e.currentTarget.style.color = '#d1d5db'}
      >
        <svg width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
        </svg>
        <span className="contact-support-text">Contact Support</span>
      </a>
    </nav>
  )
}
