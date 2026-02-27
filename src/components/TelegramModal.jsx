import { useState } from 'react'
import { api } from '../api'

export default function TelegramModal({ onClose, onConnected }) {
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const ready = token.trim().length > 20

  async function connect() {
    if (!ready || loading) return
    setLoading(true)
    setError('')
    try {
      const result = await api.validateToken(token.trim())
      if (!result.valid) {
        setError(result.error || 'Invalid token. Check it and try again.')
        return
      }
      // Pass bot info back to parent
      onConnected({ token: token.trim(), username: result.username, name: result.name })
      onClose()
    } catch (e) {
      setError(e.message || 'Could not validate token. Is the backend running?')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
      style={{
        position: 'fixed', inset: 0, zIndex: 300,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'rgba(0,0,0,0.88)', backdropFilter: 'blur(12px)', padding: '16px',
      }}
    >
      <div className="telegram-modal-box" style={{
        width: '100%', maxWidth: 1060, maxHeight: '92vh',
        background: '#0d0d1c', border: '1px solid rgba(255,255,255,0.09)',
        borderRadius: 24, display: 'flex', overflow: 'hidden', position: 'relative',
        boxShadow: '0 40px 100px rgba(0,0,0,0.85), 0 0 0 1px rgba(255,255,255,0.04)',
      }}>

        {/* Close */}
        <button
          onClick={onClose}
          style={{
            position: 'absolute', top: 20, right: 20, zIndex: 20,
            width: 34, height: 34, borderRadius: '50%',
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', color: '#9ca3af', transition: 'all .2s',
          }}
          onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.14)'; e.currentTarget.style.color = '#fff' }}
          onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.color = '#9ca3af' }}
        >
          <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* LEFT — Instructions */}
        <div className="telegram-modal-left" style={{
          flex: 1, padding: '52px 56px', overflowY: 'auto',
          display: 'flex', flexDirection: 'column',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 40 }}>
            <div style={{
              width: 50, height: 50, borderRadius: '50%',
              background: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0, boxShadow: '0 0 20px rgba(59,130,246,0.4)',
            }}>
              <svg width="24" height="24" fill="white" viewBox="0 0 24 24">
                <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.833.941z" />
              </svg>
            </div>
            <h2 style={{ color: '#fff', fontSize: 28, fontWeight: 700, margin: 0, letterSpacing: '-0.02em' }}>
              Connect Telegram
            </h2>
          </div>

          <h3 style={{ color: '#fff', fontSize: 19, fontWeight: 600, marginBottom: 24, marginTop: 0 }}>
            How to get your bot token?
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 20, marginBottom: 40 }}>
            {[
              <>Open Telegram and search for <span style={{ color: '#60a5fa', fontWeight: 600 }}>@BotFather</span>.</>,
              <><code style={{ background: 'rgba(255,255,255,0.1)', color: '#e2e8f0', padding: '3px 10px', borderRadius: 6, fontSize: 14, fontFamily: 'monospace' }}>/newbot</code> — send this command to BotFather.</>,
              'Follow the prompts: give your bot a name and a username (must end in "bot").',
              'BotFather will give you a token like: 1234567890:ABCdef... Copy the whole thing.',
              'Paste it below and click Save & Connect.',
            ].map((step, i) => (
              <div key={i} style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <span style={{
                  width: 28, height: 28, borderRadius: '50%',
                  background: 'rgba(59,130,246,0.12)', border: '1px solid rgba(59,130,246,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  color: '#60a5fa', fontSize: 13, fontWeight: 700, flexShrink: 0,
                }}>
                  {i + 1}
                </span>
                <p style={{ color: '#9ca3af', fontSize: 15, lineHeight: 1.65, margin: 0, paddingTop: 2 }}>
                  {step}
                </p>
              </div>
            ))}
          </div>

          <label style={{ color: '#fff', fontSize: 15, fontWeight: 500, marginBottom: 10, display: 'block' }}>
            Enter bot token
          </label>
          <input
            value={token}
            onChange={e => { setToken(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && connect()}
            placeholder="1234567890:ABCdefGHIjklMNOpqrsTUVwxyz"
            style={{
              width: '100%', padding: '14px 18px', borderRadius: 12, fontSize: 14,
              fontFamily: 'monospace', background: 'rgba(255,255,255,0.05)',
              border: `1px solid ${error ? 'rgba(239,68,68,0.5)' : ready ? 'rgba(59,130,246,0.55)' : 'rgba(255,255,255,0.1)'}`,
              color: '#fff', outline: 'none', marginBottom: 12,
              boxSizing: 'border-box', transition: 'border-color .2s',
            }}
          />

          {/* Error */}
          {error && (
            <div style={{
              padding: '10px 14px', borderRadius: 10, marginBottom: 12,
              background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
              color: '#f87171', fontSize: 13,
            }}>
              {error}
            </div>
          )}

          <button
            onClick={connect}
            disabled={!ready || loading}
            style={{
              width: '100%', padding: '16px 20px', borderRadius: 12,
              fontSize: 15, fontWeight: 600,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              cursor: ready && !loading ? 'pointer' : 'not-allowed',
              transition: 'all .25s',
              background: ready ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
              border: ready ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(255,255,255,0.06)',
              color: ready ? '#e2e8f0' : '#374151',
            }}
            onMouseEnter={e => {
              if (!ready) return
              e.currentTarget.style.background = 'rgba(59,130,246,0.18)'
              e.currentTarget.style.borderColor = 'rgba(59,130,246,0.55)'
              e.currentTarget.style.boxShadow = '0 0 24px rgba(59,130,246,0.3)'
              e.currentTarget.style.color = '#fff'
            }}
            onMouseLeave={e => {
              if (!ready) return
              e.currentTarget.style.background = 'rgba(255,255,255,0.08)'
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'
              e.currentTarget.style.boxShadow = 'none'
              e.currentTarget.style.color = '#e2e8f0'
            }}
          >
            {loading ? (
              <>
                <svg className="spinner" width="17" height="17" fill="none" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: .25 }} />
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: .75 }} />
                </svg>
                Validating with Telegram...
              </>
            ) : 'Save & Connect  ✓'}
          </button>
        </div>

        {/* RIGHT — Video */}
        <div className="telegram-modal-video" style={{
          width: 460, flexShrink: 0, background: '#080814',
          borderLeft: '1px solid rgba(255,255,255,0.06)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: '32px', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{
            position: 'absolute', inset: 0,
            background: 'radial-gradient(ellipse at 50% 50%, rgba(37,99,235,0.08) 0%, transparent 70%)',
            pointerEvents: 'none',
          }} />
          <div style={{
            position: 'relative', zIndex: 1, width: '100%',
            borderRadius: 16, overflow: 'hidden',
            border: '1px solid rgba(255,255,255,0.1)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
          }}>
            <video src="/demo.mp4" autoPlay loop muted playsInline
              style={{ width: '100%', display: 'block', borderRadius: 16 }} />
          </div>
        </div>
      </div>
    </div>
  )
}
