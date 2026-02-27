import { useState, useEffect } from 'react'
import { GoogleLogin } from '@react-oauth/google'
import TelegramModal from './TelegramModal'
import { api } from '../api.js'

const MODELS = [
  { id: 'openrouter/anthropic/claude-sonnet-4.6', label: 'Claude Sonnet 4.5', icon: <ClaudeIcon /> },
  { id: 'openrouter/openai/gpt-4o', label: 'GPT-4o', icon: <GptIcon /> },
  { id: 'openrouter/google/gemini-2.0-flash', label: 'Gemini Flash 2.0', icon: <GeminiIcon /> },
]

const channelBtn = {
  display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
  padding: '14px 22px', borderRadius: 14, fontSize: 15, fontWeight: 500,
  background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)',
  color: '#d1d5db', transition: 'all .15s', minWidth: 148,
}

export default function DeployWidget() {
  const [model, setModel] = useState('openrouter/anthropic/claude-sonnet-4.6')
  const [user, setUser] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [connected, setConnected] = useState(false)
  const [connectedBotInfo, setConnectedBotInfo] = useState(null)
  const [deploying, setDeploying] = useState(false)
  const [live, setLive] = useState(false)
  const [liveBotUsername, setLiveBotUsername] = useState('')
  const [toast, setToast] = useState(false)
  const [error, setError] = useState('')

  // Restore session from localStorage
  useEffect(() => {
    const stored = api.getStoredUser()
    if (stored) setUser(stored)
  }, [])

  async function handleGoogleSuccess(credentialResponse) {
    setError('')
    try {
      const userData = await api.loginWithGoogle(credentialResponse.credential)
      setUser(userData)
    } catch (e) {
      setError(e.message || 'Google sign-in failed. Please try again.')
    }
  }

  function handleGoogleError() {
    setError('Google sign-in was cancelled or failed. Please try again.')
  }

  function handleSignOut() {
    api.logout()
    setUser(null)
    setConnected(false)
    setLive(false)
  }

  async function handleDeploy() {
    if (!connected || deploying || live) return
    setDeploying(true)
    setError('')
    try {
      const result = await api.deployBot({
        telegramToken: connectedBotInfo.token,
        model: model,
        systemPrompt: 'You are an AI agent powered by AgentFlow (OpenClaw). You have full access to the web, can run code, manage files, and complete tasks autonomously. Be proactive, thorough, and helpful.',
      })
      setLiveBotUsername(result.username)
      setLive(true)
      setToast(true)
      setTimeout(() => setToast(false), 6000)
    } catch (e) {
      setError(e.message || 'Deployment failed. Please try again.')
    } finally {
      setDeploying(false)
    }
  }

  const canDeploy = connected && !live

  return (
    <>
      <div className="deploy-card hover-deploy" style={{
        maxWidth: 780, margin: '0 auto',
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(255,255,255,0.09)',
        borderRadius: 22, padding: '40px 48px',
        textAlign: 'left', boxShadow: '0 8px 40px rgba(0,0,0,0.5)',
      }}>

        {/* ── Step 1: Model ── */}
        <p style={{ color: '#fff', fontWeight: 600, fontSize: 16, marginBottom: 16 }}>
          Which model do you want as default?
        </p>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 32 }}>
          {MODELS.map(m => {
            const selected = model === m.id
            return (
              <button key={m.id} onClick={() => setModel(m.id)} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '13px 22px', borderRadius: 999, fontSize: 15, fontWeight: 500,
                cursor: 'pointer', transition: 'all .15s',
                background: selected ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.03)',
                border: selected ? '1px solid rgba(255,255,255,0.35)' : '1px solid rgba(255,255,255,0.1)',
                color: selected ? '#fff' : '#9ca3af',
              }}>
                {m.icon}
                {m.label}
                {selected && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                    <path d="M20 6L9 17l-5-5" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            )
          })}
        </div>

        {/* ── Step 2: Google Sign-in ── */}
        {!user ? (
          <div style={{ marginBottom: 32 }}>
            {/* Divider label */}
            <p style={{ color: '#fff', fontWeight: 600, fontSize: 16, marginBottom: 16 }}>
              Sign in to continue
            </p>

            {error && (
              <div style={{
                padding: '10px 14px', borderRadius: 10, marginBottom: 12,
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                color: '#f87171', fontSize: 13,
              }}>{error}</div>
            )}

            <div style={{ marginBottom: 12 }}>
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                theme="filled_black"
                size="large"
                text="signin_with"
                shape="rectangular"
              />
            </div>
            <p style={{ fontSize: 13, color: '#4b5563' }}>
              Sign in to deploy your AI assistant.{' '}
              <span style={{ color: '#3b82f6' }}>Limited cloud servers — only 11 left</span>
            </p>

            {/* Locked channel preview */}
            <p style={{ color: '#374151', fontWeight: 600, fontSize: 16, marginTop: 24, marginBottom: 12 }}>
              Which channel do you want to use?
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', opacity: 0.35, pointerEvents: 'none' }}>
              <button style={{ ...channelBtn }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><TgIcon /> Telegram</span>
              </button>
              <button style={{ ...channelBtn }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><DiscordIcon /> Discord</span>
                <span style={{ fontSize: 12, color: '#9ca3af', marginTop: 4, paddingLeft: 30 }}>Coming soon</span>
              </button>
              <button style={{ ...channelBtn }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}><WAIcon /> WhatsApp</span>
                <span style={{ fontSize: 12, color: '#9ca3af', marginTop: 4, paddingLeft: 30 }}>Coming soon</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Signed-in user row */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 14,
              marginBottom: 28, padding: '13px 18px', borderRadius: 14,
              background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
            }}>
              {user.picture
                ? <img src={user.picture} alt="" style={{ width: 38, height: 38, borderRadius: '50%' }} />
                : <div style={{
                    width: 38, height: 38, borderRadius: '50%', background: '#2563eb',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, fontSize: 15, color: '#fff',
                  }}>{(user.name || 'U')[0].toUpperCase()}</div>
              }
              <div>
                <div style={{ color: '#fff', fontSize: 14, fontWeight: 600 }}>{user.name}</div>
                <div style={{ color: '#4b5563', fontSize: 12 }}>{user.email}</div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                <div style={{
                  padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 700,
                  background: 'rgba(34,197,94,0.12)', border: '1px solid rgba(34,197,94,0.3)',
                  color: '#4ade80',
                }}>
                  ${((user.credits_balance ?? 1500) / 100).toFixed(2)} credits
                </div>
                <button onClick={handleSignOut}
                  style={{ background: 'none', border: 'none', color: '#4b5563', fontSize: 11, cursor: 'pointer', padding: 0 }}>
                  Sign out
                </button>
              </div>
            </div>

            {/* ── Step 3: Channel ── */}
            <p style={{ color: '#fff', fontWeight: 600, fontSize: 16, marginBottom: 16 }}>
              Which channel do you want to use?
            </p>
            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 28 }}>

              {/* Telegram */}
              <button onClick={() => !live && setShowModal(true)} style={{
                ...channelBtn,
                border: connected ? '1px solid rgba(59,130,246,0.5)' : '1px solid rgba(255,255,255,0.1)',
                background: connected ? 'rgba(59,130,246,0.08)' : 'rgba(255,255,255,0.04)',
                cursor: live ? 'default' : 'pointer',
              }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#e2e8f0' }}>
                  <TgIcon /> Telegram
                  {connected && <span className="dot-pulse" style={{ width: 7, height: 7, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />}
                </span>
                {connected && connectedBotInfo && (
                  <span style={{ fontSize: 12, color: '#60a5fa', marginTop: 4, paddingLeft: 30 }}>@{connectedBotInfo.username}</span>
                )}
              </button>

              <button disabled style={{ ...channelBtn, cursor: 'not-allowed', opacity: 0.5 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#9ca3af' }}><DiscordIcon /> Discord</span>
                <span style={{ fontSize: 12, color: '#9ca3af', marginTop: 4, paddingLeft: 30 }}>Coming soon</span>
              </button>

              <button disabled style={{ ...channelBtn, cursor: 'not-allowed', opacity: 0.5 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#9ca3af' }}><WAIcon /> WhatsApp</span>
                <span style={{ fontSize: 12, color: '#9ca3af', marginTop: 4, paddingLeft: 30 }}>Coming soon</span>
              </button>
            </div>

            {/* Error */}
            {error && (
              <div style={{
                padding: '12px 16px', borderRadius: 10, marginBottom: 16,
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
                color: '#f87171', fontSize: 14,
              }}>{error}</div>
            )}

            {/* ── Step 4: Deploy ── */}
            <button
              onClick={handleDeploy}
              disabled={!canDeploy}
              style={{
                width: '100%', padding: '16px', borderRadius: 14,
                fontSize: 15, fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                marginBottom: 14, transition: 'all .25s',
                cursor: canDeploy ? 'pointer' : 'not-allowed',
                background: live
                  ? 'linear-gradient(135deg,#15803d,#22c55e)'
                  : canDeploy
                  ? 'linear-gradient(135deg,#1e40af,#3b82f6)'
                  : 'rgba(255,255,255,0.04)',
                border: live
                  ? '1px solid rgba(74,222,128,0.3)'
                  : canDeploy
                  ? '1px solid rgba(59,130,246,0.4)'
                  : '1px solid rgba(255,255,255,0.08)',
                color: canDeploy || live ? '#fff' : '#4b5563',
                boxShadow: live
                  ? '0 0 30px rgba(34,197,94,0.3)'
                  : canDeploy
                  ? '0 0 30px rgba(59,130,246,0.35)'
                  : 'none',
              }}
            >
              {deploying ? (
                <>
                  <svg className="spinner" width="18" height="18" fill="none" viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: .25 }} />
                    <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: .75 }} />
                  </svg>
                  Deploying...
                </>
              ) : live ? (
                <>
                  <span className="dot-pulse" style={{ width: 9, height: 9, borderRadius: '50%', background: '#4ade80', display: 'inline-block' }} />
                  Bot is Live 🎉
                </>
              ) : (
                <>
                  <svg width="17" height="17" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                  Deploy AgentFlow
                </>
              )}
            </button>

            <p style={{ textAlign: 'center', fontSize: 13, color: live ? '#4ade80' : connected ? '#4ade80' : '#4b5563' }}>
              {live
                ? `✓ @${liveBotUsername} is live! Open Telegram and message your bot.`
                : connected
                ? '✓ Telegram connected — click Deploy to go live.'
                : <>Connect Telegram to continue. <span style={{ color: '#3b82f6' }}>Limited cloud servers — only 11 left</span></>
              }
            </p>
          </>
        )}
      </div>

      {showModal && (
        <TelegramModal
          onClose={() => setShowModal(false)}
          onConnected={(info) => { setConnected(true); setConnectedBotInfo(info) }}
        />
      )}

      {toast && (
        <div style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 500,
          display: 'flex', alignItems: 'center', gap: 12,
          padding: '14px 22px', borderRadius: 16,
          background: 'rgba(21,128,61,0.2)', border: '1px solid rgba(74,222,128,0.35)',
          backdropFilter: 'blur(10px)',
        }}>
          <span className="dot-pulse" style={{ width: 9, height: 9, borderRadius: '50%', background: '#4ade80', flexShrink: 0, display: 'inline-block' }} />
          <div>
            <div style={{ color: '#4ade80', fontWeight: 600, fontSize: 14 }}>Bot is Live!</div>
            <div style={{ color: 'rgba(74,222,128,0.6)', fontSize: 12 }}>@{liveBotUsername} is running 24/7</div>
          </div>
        </div>
      )}
    </>
  )
}

function ClaudeIcon() {
  const petals = [0, 45, 90, 135, 180, 225, 270, 315]
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#cc785c">
      {petals.map(angle => (
        <ellipse key={angle} cx="12" cy="6.8" rx="1.1" ry="3.6" transform={`rotate(${angle} 12 12)`} />
      ))}
    </svg>
  )
}
function GptIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#d1d5db">
      <path d="M22.282 9.821a5.985 5.985 0 00-.516-4.91 6.046 6.046 0 00-6.51-2.9A6.065 6.065 0 004.981 4.18a5.985 5.985 0 00-3.998 2.9 6.046 6.046 0 00.743 7.097 5.98 5.98 0 00.51 4.911 6.051 6.051 0 006.515 2.9A5.985 5.985 0 0013.26 24a6.056 6.056 0 005.772-4.206 5.99 5.99 0 003.997-2.9 6.056 6.056 0 00-.747-7.073zM13.26 22.43a4.476 4.476 0 01-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 00.392-.681v-6.737l2.02 1.168a.071.071 0 01.038.052v5.583a4.504 4.504 0 01-4.494 4.494zM3.6 18.304a4.47 4.47 0 01-.535-3.014l.142.085 4.783 2.759a.771.771 0 00.78 0l5.843-3.369v2.332a.08.08 0 01-.033.062L9.74 19.95a4.5 4.5 0 01-6.14-1.646zM2.34 7.896a4.485 4.485 0 012.366-1.973V11.6a.766.766 0 00.388.677l5.815 3.355-2.02 1.168a.076.076 0 01-.071 0l-4.83-2.786A4.504 4.504 0 012.34 7.872zm16.597 3.855l-5.833-3.387L15.119 7.2a.076.076 0 01.071 0l4.83 2.791a4.494 4.494 0 01-.676 8.105v-5.678a.79.79 0 00-.407-.667zm2.01-3.023l-.141-.085-4.774-2.782a.776.776 0 00-.785 0L9.409 9.23V6.897a.066.066 0 01.028-.061l4.83-2.787a4.5 4.5 0 016.68 4.66zm-12.64 4.135l-2.02-1.164a.08.08 0 01-.038-.057V6.075a4.5 4.5 0 017.375-3.453l-.142.08L8.704 5.46a.795.795 0 00-.393.681zm1.097-2.365l2.602-1.5 2.607 1.5v2.999l-2.597 1.5-2.607-1.5z" />
    </svg>
  )
}
function GeminiIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <defs>
        <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#4285F4" /><stop offset="100%" stopColor="#EA4335" />
        </linearGradient>
        <linearGradient id="g2" x1="100%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FBBC04" /><stop offset="100%" stopColor="#34A853" />
        </linearGradient>
      </defs>
      <path d="M12 2C12 2 11.3 8.2 8.8 11.2C6.3 11.5 2 12 2 12C2 12 8.2 12.7 8.8 12.8C11.3 15.8 12 22 12 22L12 12Z" fill="url(#g1)" />
      <path d="M12 2C12 2 12.7 8.2 15.2 11.2C17.7 11.5 22 12 22 12C22 12 15.8 12.7 15.2 12.8C12.7 15.8 12 22 12 22L12 12Z" fill="url(#g2)" />
    </svg>
  )
}
function TgIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="12" fill="#29A9EB" />
      <path fill="#fff" d="M17.894 7.22l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.447 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.12l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.194 1.006.131.833.941z" />
    </svg>
  )
}
function DiscordIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#5865F2">
      <path d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09a.09.09 0 0 0-.07-.03c-1.5.26-2.93.71-4.27 1.33a.09.09 0 0 0-.03.02C2.18 10.1 1.3 14.93 1.67 19.73c0 .02.01.04.03.05 1.8 1.32 3.53 2.12 5.24 2.65a.08.08 0 0 0 .07-.02c.4-.55.76-1.13 1.07-1.74a.08.08 0 0 0-.04-.09 10.72 10.72 0 0 1-1.64-.78.08.08 0 0 1 0-.11l.33-.26a.07.07 0 0 1 .07 0c3.44 1.57 7.15 1.57 10.55 0a.07.07 0 0 1 .07.01l.33.26a.08.08 0 0 1-.01.11 10.8 10.8 0 0 1-1.63.78.08.08 0 0 0-.04.09c.32.61.68 1.19 1.07 1.74a.08.08 0 0 0 .07.02c1.72-.53 3.45-1.33 5.25-2.65a.08.08 0 0 0 .03-.05c.44-4.53-.74-8.46-3.1-11.95a.06.06 0 0 0-.04-.02zM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.84 2.12-1.89 2.12zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12 0 1.17-.83 2.12-1.89 2.12z" />
    </svg>
  )
}
function WAIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="#25D366">
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  )
}
