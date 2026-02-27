const API_URL = ''  // Vite proxies /api → localhost:8000, no CORS needed

function getToken() {
  return localStorage.getItem('agentflow_token')
}

function setToken(token) {
  localStorage.setItem('agentflow_token', token)
}

function clearToken() {
  localStorage.removeItem('agentflow_token')
  localStorage.removeItem('agentflow_user')
}

async function request(path, options = {}) {
  const token = getToken()
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${API_URL}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.detail || `Request failed: ${res.status}`)
  }
  return data
}

export const api = {
  // Auth
  async loginWithGoogle(googleToken) {
    const data = await request('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ token: googleToken }),
    })
    setToken(data.access_token)
    localStorage.setItem('agentflow_user', JSON.stringify(data.user))
    return data.user
  },

  logout() {
    clearToken()
  },

  getStoredUser() {
    try {
      return JSON.parse(localStorage.getItem('agentflow_user'))
    } catch {
      return null
    }
  },

  // Telegram
  async validateToken(telegramToken) {
    return request('/api/bots/validate-token', {
      method: 'POST',
      body: JSON.stringify({ token: telegramToken }),
    })
  },

  // Deploy
  async deployBot({ telegramToken, model, systemPrompt }) {
    return request('/api/bots/deploy', {
      method: 'POST',
      body: JSON.stringify({
        telegram_token: telegramToken,
        model,
        system_prompt: systemPrompt,
      }),
    })
  },

  // List bots
  async listBots() {
    return request('/api/bots/')
  },

  // Stop bot
  async stopBot(botId) {
    return request(`/api/bots/${botId}/stop`, { method: 'POST' })
  },
}
