"""
LLM Proxy Router — intercepts OpenClaw's API calls to track credits.

OpenClaw is configured with:
  OPENAI_API_KEY = user's proxy_token
  OPENAI_BASE_URL = http://localhost:8000/llm-proxy/{proxy_token}

So every LLM call from OpenClaw hits:
  POST /llm-proxy/{proxy_token}/v1/chat/completions

We:
  1. Authenticate the user via proxy_token
  2. Check they have credits
  3. Forward to OpenRouter (with our API key)
  4. Track token usage → deduct credits
  5. Return response (streaming or not)
"""
import json
import logging
import os
from datetime import datetime, timezone

import httpx
from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse, JSONResponse
from sqlalchemy.orm import Session

from database import SessionLocal, get_db
from models import User, CreditTransaction

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/llm-proxy", tags=["llm-proxy"])

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_BASE = "https://openrouter.ai/api/v1"

# Blended cost per 1M tokens in cents
COST_PER_MILLION: dict = {
    "anthropic/claude-sonnet-4-5": 500,     # ~$5/1M blended
    "anthropic/claude-sonnet-4-5-20250929": 500,
    "anthropic/claude-opus-4": 2000,        # ~$20/1M blended
    "openai/gpt-4o": 500,                   # ~$5/1M blended
    "openai/gpt-4o-mini": 30,               # ~$0.30/1M blended
    "google/gemini-2.0-flash": 15,          # ~$0.15/1M blended
    "google/gemini-2.5-flash": 20,          # ~$0.20/1M blended
}
DEFAULT_COST = 500  # fallback $5/1M


def calculate_cost_cents(model: str, total_tokens: int) -> int:
    rate = COST_PER_MILLION.get(model, DEFAULT_COST)
    return max(1, int((total_tokens / 1_000_000) * rate))


def get_user_by_proxy_token(proxy_token: str, db: Session) -> User:
    user = db.query(User).filter(User.llm_proxy_token == proxy_token).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid proxy token")
    return user


def deduct_credits(user_id: int, model: str, total_tokens: int):
    """Deduct credits in a fresh DB session (safe to call from generators)."""
    if total_tokens <= 0:
        return
    db = SessionLocal()
    try:
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            return
        cost = calculate_cost_cents(model, total_tokens)
        user.credits_balance = max(0, user.credits_balance - cost)
        txn = CreditTransaction(
            user_id=user_id,
            amount=-cost,
            description=f"{model} · {total_tokens:,} tokens",
        )
        db.add(txn)
        db.commit()
        logger.info(f"User {user_id}: -{cost}¢ ({total_tokens} tokens, {model}) → balance {user.credits_balance}¢")
    except Exception as e:
        logger.error(f"Credit deduction error: {e}")
        db.rollback()
    finally:
        db.close()


# ── Models list (OpenAI SDK calls this on init) ─────────────────────────────

@router.get("/{proxy_token}/v1/models")
async def list_models(proxy_token: str, db: Session = Depends(get_db)):
    get_user_by_proxy_token(proxy_token, db)
    return {
        "object": "list",
        "data": [
            {"id": "anthropic/claude-sonnet-4-5", "object": "model"},
            {"id": "openai/gpt-4o", "object": "model"},
            {"id": "google/gemini-2.0-flash", "object": "model"},
        ],
    }


# ── Chat completions (streaming + non-streaming) ────────────────────────────

@router.post("/{proxy_token}/v1/chat/completions")
async def proxy_chat_completions(
    proxy_token: str,
    request: Request,
    db: Session = Depends(get_db),
):
    user = get_user_by_proxy_token(proxy_token, db)

    if user.credits_balance <= 0:
        raise HTTPException(
            status_code=402,
            detail="You have run out of credits. Visit agentflow.ai to add more.",
        )

    body = await request.json()
    model = body.get("model", "anthropic/claude-sonnet-4-6")
    is_streaming = body.get("stream", False)

    # Cap max_tokens — OpenClaw defaults to 65536 which breaks low-balance accounts
    body = dict(body)
    if body.get("max_tokens", 0) > 4096:
        body["max_tokens"] = 4096

    forward_headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://agentflow.ai",
        "X-Title": "AgentFlow",
    }

    user_id = user.id  # capture before session closes

    # ── Streaming response ───────────────────────────────────────────────────
    if is_streaming:
        async def stream_generator():
            total_tokens = 0
            final_model = model
            try:
                async with httpx.AsyncClient(timeout=120) as client:
                    async with client.stream(
                        "POST",
                        f"{OPENROUTER_BASE}/chat/completions",
                        json=body,
                        headers=forward_headers,
                    ) as resp:
                        async for raw_chunk in resp.aiter_bytes():
                            yield raw_chunk
                            # Parse SSE chunks to find usage
                            try:
                                text = raw_chunk.decode(errors="ignore")
                                for line in text.splitlines():
                                    if not line.startswith("data: "):
                                        continue
                                    payload = line[6:].strip()
                                    if payload in ("", "[DONE]"):
                                        continue
                                    data = json.loads(payload)
                                    usage = data.get("usage") or {}
                                    if usage.get("total_tokens"):
                                        total_tokens = usage["total_tokens"]
                                    if data.get("model"):
                                        final_model = data["model"]
                            except Exception:
                                pass
            finally:
                deduct_credits(user_id, final_model, total_tokens)

        return StreamingResponse(stream_generator(), media_type="text/event-stream")

    # ── Non-streaming response ───────────────────────────────────────────────
    async with httpx.AsyncClient(timeout=120) as client:
        resp = await client.post(
            f"{OPENROUTER_BASE}/chat/completions",
            json=body,
            headers=forward_headers,
        )

    data = resp.json()
    usage = data.get("usage", {})
    total_tokens = usage.get("total_tokens", 0)
    actual_model = data.get("model", model)
    deduct_credits(user_id, actual_model, total_tokens)

    return JSONResponse(content=data, status_code=resp.status_code)


# ── Credits info endpoint ───────────────────────────────────────────────────

@router.get("/{proxy_token}/credits")
async def get_credits_via_proxy(proxy_token: str, db: Session = Depends(get_db)):
    """OpenClaw can call this to show the user their credit balance."""
    user = get_user_by_proxy_token(proxy_token, db)
    return {
        "credits_balance": user.credits_balance,
        "credits_usd": round(user.credits_balance / 100, 2),
    }
