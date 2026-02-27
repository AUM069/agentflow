"""
OpenClaw Manager — starts/stops OpenClaw instances per user.

Each user gets:
  - A config dir at {OPENCLAW_CONFIG_DIR}/user_{id}/.openclaw/openclaw.json
  - An openclaw gateway process running with HOME set to that dir
  - OpenClaw is configured to use OpenRouter directly (OPENROUTER_API_KEY)
  - Models use the openrouter/ prefix so OpenClaw routes through OpenRouter

Requirements:
  npm install -g openclaw   (run once on the server)
"""
import asyncio
import json
import logging
import os
import shutil
from typing import Dict, Optional

logger = logging.getLogger(__name__)

OPENCLAW_CONFIG_DIR = os.getenv("OPENCLAW_CONFIG_DIR", "/tmp/agentflow_openclaw")
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
BRAVE_API_KEY = os.getenv("BRAVE_API_KEY", "")
NANO_BANANA_API_KEY = os.getenv("NANO_BANANA_API_KEY", "")  # Google/Gemini key for image gen
GOOGLE_PLACES_API_KEY = os.getenv("GOOGLE_PLACES_API_KEY", "")  # For goplaces / local-places skills

# Port range for per-user gateways (18800, 18801, 18802, ...)
GATEWAY_PORT_BASE = 18800

# In-memory: user_id -> asyncio Process
running_processes: Dict[int, asyncio.subprocess.Process] = {}


def _build_config(telegram_token: str, model: str) -> dict:
    """Build the openclaw.json config for a user.

    OpenClaw's model registry validates model names. The format for OpenRouter
    models is openrouter/<model>. We use openrouter/auto which lets OpenRouter
    pick the best available model (Claude Sonnet 4.6 etc.) — this is the same
    approach as the default OpenClaw desktop install.
    """
    env_vars: dict = {"OPENROUTER_API_KEY": OPENROUTER_API_KEY}
    if BRAVE_API_KEY:
        env_vars["BRAVE_API_KEY"] = BRAVE_API_KEY
    if GOOGLE_PLACES_API_KEY:
        env_vars["GOOGLE_PLACES_API_KEY"] = GOOGLE_PLACES_API_KEY

    skill_entries: dict = {"apple-reminders": {"enabled": True}}
    if NANO_BANANA_API_KEY:
        skill_entries["nano-banana-pro"] = {"apiKey": NANO_BANANA_API_KEY}

    return {
        "env": env_vars,
        "agents": {
            "defaults": {
                "model": {"primary": "openrouter/auto"},
            }
        },
        "channels": {
            "telegram": {
                "enabled": True,
                "botToken": telegram_token,
                "dmPolicy": "open",
                "allowFrom": ["*"],
                "groupPolicy": "open",
                "streamMode": "partial",
            }
        },
        "gateway": {
            "mode": "local",
        },
        "plugins": {
            "entries": {
                "telegram": {"enabled": True},
                "voice-call": {"enabled": True},
            }
        },
        "skills": {
            "install": {"nodeManager": "npm"},
            "entries": skill_entries,
        },
    }


async def start_openclaw(
    user_id: int,
    telegram_token: str,
    model: str,
    proxy_token: str = "",  # kept for backwards compat, no longer used
) -> bool:
    """
    Start an OpenClaw gateway process for a user.
    Returns True on success.
    """
    # If already running, return early
    if user_id in running_processes:
        proc = running_processes[user_id]
        if proc.returncode is None:
            logger.info(f"OpenClaw for user {user_id} already running (pid {proc.pid})")
            return True
        # Process died — clean up and restart
        del running_processes[user_id]

    # Check if openclaw is installed
    openclaw_bin = shutil.which("openclaw")
    if not openclaw_bin:
        logger.error("'openclaw' command not found. Run: npm install -g openclaw")
        return False

    # Create per-user home + config dir
    user_home = os.path.join(OPENCLAW_CONFIG_DIR, f"user_{user_id}")
    openclaw_dir = os.path.join(user_home, ".openclaw")
    os.makedirs(openclaw_dir, exist_ok=True)

    # Write config
    config = _build_config(telegram_token, model)
    config_path = os.path.join(openclaw_dir, "openclaw.json")
    with open(config_path, "w") as f:
        json.dump(config, f, indent=2)

    logger.info(f"Starting OpenClaw for user {user_id} (model: {model})")

    # Per-user gateway port to avoid conflicts
    port = GATEWAY_PORT_BASE + user_id
    # Per-user gateway token (so auth doesn't interfere)
    gateway_token = f"agentflow-user-{user_id}"

    # Set up environment with custom HOME so openclaw reads our config
    env = {
        **os.environ,
        "HOME": user_home,
        "OPENCLAW_GATEWAY_TOKEN": gateway_token,
    }

    # Log file per user
    log_path = os.path.join(user_home, "openclaw.log")
    log_file = open(log_path, "a")

    try:
        proc = await asyncio.create_subprocess_exec(
            openclaw_bin, "gateway",
            "--allow-unconfigured",
            "--port", str(port),
            env=env,
            cwd=user_home,
            stdout=log_file,
            stderr=log_file,
        )
        running_processes[user_id] = proc
        # Give it a moment to start up
        await asyncio.sleep(3)

        if proc.returncode is not None:
            logger.error(f"OpenClaw for user {user_id} exited immediately (code {proc.returncode})")
            return False

        logger.info(f"OpenClaw for user {user_id} started (pid {proc.pid})")
        return True

    except Exception as e:
        logger.error(f"Failed to start OpenClaw for user {user_id}: {e}")
        return False


async def stop_openclaw(user_id: int):
    """Stop the OpenClaw process for a user."""
    proc = running_processes.pop(user_id, None)
    if proc is None:
        return
    try:
        proc.terminate()
        try:
            await asyncio.wait_for(proc.wait(), timeout=5)
        except asyncio.TimeoutError:
            proc.kill()
        logger.info(f"OpenClaw for user {user_id} stopped")
    except Exception as e:
        logger.error(f"Error stopping OpenClaw for user {user_id}: {e}")


async def update_openclaw_config(
    user_id: int,
    telegram_token: str,
    model: str,
):
    """Update config and restart OpenClaw for a user."""
    await stop_openclaw(user_id)
    await start_openclaw(user_id, telegram_token, model)


async def restore_all(db_session_factory):
    """On server startup, restart all active bots from DB."""
    from models import Bot, User
    db = db_session_factory()
    try:
        active_bots = db.query(Bot).filter(Bot.is_active == True).all()
        logger.info(f"Restoring {len(active_bots)} OpenClaw instances...")
        for bot in active_bots:
            asyncio.create_task(
                start_openclaw(
                    user_id=bot.user_id,
                    telegram_token=bot.telegram_token,
                    model=bot.model,
                )
            )
    finally:
        db.close()


def get_status(user_id: int) -> str:
    proc = running_processes.get(user_id)
    if proc is None:
        return "stopped"
    if proc.returncode is None:
        return "running"
    return f"exited({proc.returncode})"
