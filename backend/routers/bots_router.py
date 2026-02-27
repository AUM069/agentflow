from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models import Bot, User, generate_proxy_token
from auth import get_current_user
import openclaw_manager
import telegram_manager   # kept for token validation only

router = APIRouter(prefix="/bots", tags=["bots"])


class ValidateTokenRequest(BaseModel):
    token: str


class DeployBotRequest(BaseModel):
    telegram_token: str
    model: str = "openrouter/anthropic/claude-sonnet-4.6"
    system_prompt: str = "You are a helpful AI assistant powered by AgentFlow."


@router.post("/validate-token")
async def validate_token(body: ValidateTokenRequest):
    """Validate a Telegram bot token (no auth needed — used before sign-in)."""
    result = await telegram_manager.validate_telegram_token(body.token)
    return result


@router.post("/deploy")
async def deploy_bot(
    body: DeployBotRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """
    Deploy an OpenClaw instance for the authenticated user.
    - Validates their Telegram token
    - Creates/updates the Bot record
    - Ensures the user has a proxy token (for LLM credit tracking)
    - Starts an OpenClaw process with their config
    """
    # Validate Telegram token
    info = await telegram_manager.validate_telegram_token(body.telegram_token)
    if not info["valid"]:
        raise HTTPException(status_code=400, detail=f"Invalid Telegram token: {info.get('error', 'Unknown error')}")

    # Ensure user has a proxy token (generated once, persisted)
    if not current_user.llm_proxy_token:
        current_user.llm_proxy_token = generate_proxy_token()
        db.commit()

    # Create or update the Bot record
    bot = db.query(Bot).filter(Bot.telegram_token == body.telegram_token).first()
    if bot:
        bot.model = body.model
        bot.system_prompt = body.system_prompt
        bot.bot_username = info["username"]
        bot.bot_name = info["name"]
        bot.user_id = current_user.id
    else:
        bot = Bot(
            user_id=current_user.id,
            telegram_token=body.telegram_token,
            bot_username=info["username"],
            bot_name=info["name"],
            model=body.model,
            system_prompt=body.system_prompt,
        )
        db.add(bot)

    db.commit()
    db.refresh(bot)

    # Start OpenClaw (uses OpenRouter as the LLM provider)
    success = await openclaw_manager.start_openclaw(
        user_id=current_user.id,
        telegram_token=body.telegram_token,
        model=body.model,
    )

    if not success:
        raise HTTPException(
            status_code=500,
            detail=(
                "Failed to start OpenClaw. Make sure it is installed: "
                "npm install -g openclaw"
            ),
        )

    bot.is_active = True
    db.commit()

    return {
        "success": True,
        "bot_id": bot.id,
        "username": bot.bot_username,
        "name": bot.bot_name,
        "model": bot.model,
        "message": f"Bot @{bot.bot_username} is now live powered by OpenClaw!",
    }


@router.get("/")
def list_bots(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List all bots for the authenticated user."""
    bots = db.query(Bot).filter(Bot.user_id == current_user.id).all()
    return [
        {
            "id": b.id,
            "username": b.bot_username,
            "name": b.bot_name,
            "model": b.model,
            "is_active": b.is_active,
            "status": openclaw_manager.get_status(current_user.id),
            "created_at": b.created_at.isoformat() if b.created_at else None,
            "last_active": b.last_active.isoformat() if b.last_active else None,
        }
        for b in bots
    ]


@router.post("/{bot_id}/stop")
async def stop_bot(
    bot_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    bot = db.query(Bot).filter(Bot.id == bot_id, Bot.user_id == current_user.id).first()
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")

    await openclaw_manager.stop_openclaw(current_user.id)
    bot.is_active = False
    db.commit()
    return {"success": True, "message": "Bot stopped"}
