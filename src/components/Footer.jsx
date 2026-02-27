export default function Footer() {
  return (
    <footer style={{
      position: 'relative', zIndex: 10, textAlign: 'center',
      padding: '40px 32px', borderTop: '1px solid rgba(255,255,255,0.06)',
    }}>
      <div style={{ marginBottom: 10 }}>
        <span style={{ color: '#d1d5db', fontWeight: 600, fontSize: 15 }}>AgentFlow</span>
      </div>
      <p style={{ color: '#374151', fontSize: 13 }}>© 2026 AgentFlow. All rights reserved.</p>
      <p style={{ color: '#1f2937', fontSize: 12, marginTop: 4 }}>
        Powered by{' '}
        <a href="https://openclaw.ai" target="_blank" rel="noreferrer" style={{ color: '#2563eb' }}>
          OpenClaw
        </a>
      </p>
    </footer>
  )
}
