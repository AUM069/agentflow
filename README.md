# AgentFlow

Deploy AI bots to Telegram in under 1 minute — powered by [OpenClaw](https://openclaw.ai) and Claude via OpenRouter.

---

## What it does

- Sign up and connect a Telegram bot token
- Pick an AI model
- Click Deploy — your AI agent goes live on Telegram instantly

The bot can chat, browse the web, run shell commands, manage files, send messages, set reminders, generate images, and much more via OpenClaw's built-in skills.

---

## Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19 + Vite + Tailwind CSS |
| Backend | Python FastAPI |
| Database | PostgreSQL |
| AI | Claude Sonnet 4.6 via OpenRouter |
| Agent runtime | OpenClaw (Node.js) |

---

## Prerequisites

```bash
# Node.js 20+
brew install node

# Python 3.11+
brew install python@3.13

# PostgreSQL
brew install postgresql@16
brew services start postgresql@16

# OpenClaw — the AI agent runtime
npm install -g openclaw

# uv — for nano-pdf skill
brew install uv
```

---

## OpenClaw Skills Setup

OpenClaw has 49 built-in skills. Run these to unlock them all:

```bash
# Add steipete's homebrew tap
brew tap steipete/tap

# Core tools
brew install gh jq ripgrep tmux gemini-cli himalaya openai-whisper

# OpenClaw skill CLIs
brew install \
  antoniorodr/memo/memo \
  steipete/tap/peekaboo \
  steipete/tap/camsnap \
  steipete/tap/gifgrep \
  steipete/tap/summarize \
  steipete/tap/sag \
  steipete/tap/imsg \
  steipete/tap/gogcli \
  steipete/tap/goplaces \
  steipete/tap/ordercli \
  steipete/tap/songsee \
  steipete/tap/spogo \
  yakitrak/yakitrak/obsidian-cli

brew install --cask codexbar

npm install -g clawhub mcporter @steipete/oracle

uv tool install nano-pdf

# Go tools
brew install go
go install github.com/Hyaxia/blogwatcher/cmd/blogwatcher@latest
go install github.com/ossianhempel/things3-cli/cmd/things@latest
ln -sf ~/go/bin/blogwatcher /opt/homebrew/bin/blogwatcher
ln -sf ~/go/bin/things /opt/homebrew/bin/things
```

Check skill status:
```bash
openclaw skills check
```

---

## Setup

### 1. Clone

```bash
git clone https://github.com/yourusername/agentflow.git
cd agentflow
```

### 2. Backend

```bash
cd backend

# Set up environment
cp .env.example .env
# Fill in your values in .env

# Create the database
psql -U postgres -f setup_db.sql

# Install dependencies
pip install -r requirements.txt

# Start
./start.sh
# Runs on http://localhost:8000
```

### 3. Frontend

```bash
# From project root
cp .env.example .env.local
# Fill in your values in .env.local

npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Environment Variables

### `backend/.env`

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `JWT_SECRET` | Random secret — generate with `openssl rand -hex 32` |
| `OPENROUTER_API_KEY` | OpenRouter API key — get at openrouter.ai |
| `OPENCLAW_CONFIG_DIR` | Per-user OpenClaw config directory (default: `/tmp/agentflow_openclaw`) |
| `NANO_BANANA_API_KEY` | Google/Gemini API key — image generation skill (optional) |
| `GOOGLE_PLACES_API_KEY` | Google Places API key — local search skill (optional) |
| `BRAVE_API_KEY` | Brave Search API key — web search skill (optional, free tier available) |

### `.env.local` (frontend)

| Variable | Description |
|---|---|
| `VITE_API_URL` | Backend URL (default: `http://localhost:8000`) |

---

## How it works

1. User deploys a bot → FastAPI saves it to PostgreSQL
2. `openclaw_manager.py` spawns an `openclaw gateway` process per user
3. Each user gets an isolated config at `OPENCLAW_CONFIG_DIR/user_{id}/`
4. OpenClaw connects to Telegram using the bot token
5. All AI requests go through OpenRouter using `openrouter/auto`

---

## Deployment

Run locally for demo:
```bash
./backend/start.sh   # backend on :8000
npm run dev          # frontend on :5173
```

For VPS deployment, use a process manager like `pm2`:
```bash
npm install -g pm2
pm2 start backend/start.sh --name agentflow
```

---

## License

MIT
