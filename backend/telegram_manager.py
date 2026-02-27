import asyncio
import json
import logging
import re
from datetime import datetime, timezone
from typing import Dict
from telegram import Update, Bot
from telegram.ext import Application, MessageHandler, CommandHandler, filters, ContextTypes
from openai import AsyncOpenAI
from sqlalchemy.orm import Session
from database import SessionLocal
from models import Bot as BotModel, Conversation
import httpx
import os

logger = logging.getLogger(__name__)

openrouter_client = AsyncOpenAI(
    api_key=os.getenv("OPENROUTER_API_KEY", ""),
    base_url="https://openrouter.ai/api/v1",
)

# Store running bot applications: token -> Application
running_bots: Dict[str, Application] = {}

# Tool definitions for Claude
TOOLS = [
    {
        "type": "function",
        "function": {
            "name": "web_search",
            "description": (
                "Search the web for current information, news, research, facts, or links. "
                "Use this whenever you need up-to-date or real-world information."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {"type": "string", "description": "The search query"},
                    "max_results": {"type": "integer", "description": "Number of results to return (default 6)", "default": 6},
                },
                "required": ["query"],
            },
        },
    },
    {
        "type": "function",
        "function": {
            "name": "fetch_webpage",
            "description": (
                "Fetch and read the content of a webpage or article. "
                "Use this after web_search to get detailed information from a specific URL."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "url": {"type": "string", "description": "The full URL to fetch"},
                },
                "required": ["url"],
            },
        },
    },
]


async def execute_web_search(query: str, max_results: int = 6) -> str:
    try:
        from duckduckgo_search import DDGS

        def _search():
            with DDGS() as ddgs:
                return list(ddgs.text(query, max_results=max_results))

        results = await asyncio.to_thread(_search)
        if not results:
            return "No results found for this query."

        parts = []
        for i, r in enumerate(results, 1):
            parts.append(f"[{i}] {r.get('title', 'N/A')}\nURL: {r.get('href', 'N/A')}\n{r.get('body', '')}")
        return "\n\n".join(parts)
    except Exception as e:
        logger.error(f"Web search error: {e}")
        return f"Search failed: {e}"


async def execute_fetch_webpage(url: str) -> str:
    try:
        async with httpx.AsyncClient(timeout=15, follow_redirects=True) as client:
            resp = await client.get(url, headers={"User-Agent": "Mozilla/5.0 (compatible; AgentFlow/1.0)"})
            resp.raise_for_status()
            # Strip scripts, styles, and HTML tags
            text = re.sub(r'<script[^>]*>.*?</script>', '', resp.text, flags=re.DOTALL)
            text = re.sub(r'<style[^>]*>.*?</style>', '', text, flags=re.DOTALL)
            text = re.sub(r'<[^>]+>', ' ', text)
            text = re.sub(r'\s+', ' ', text).strip()
            return text[:4000] + ("..." if len(text) > 4000 else "")
    except Exception as e:
        logger.error(f"Fetch webpage error for {url}: {e}")
        return f"Failed to fetch {url}: {e}"


async def call_claude(messages: list, system_prompt: str, model: str) -> str:
    """Agentic loop: call Claude with tools, execute tool calls, repeat until final answer."""
    working_messages = [{"role": "system", "content": system_prompt}] + messages[-20:]

    for iteration in range(8):  # max 8 tool-call rounds
        try:
            response = await openrouter_client.chat.completions.create(
                model=model,
                max_tokens=2048,
                messages=working_messages,
                tools=TOOLS,
                tool_choice="auto",
                extra_headers={
                    "HTTP-Referer": "https://agentflow.ai",
                    "X-Title": "AgentFlow",
                },
            )
        except Exception as e:
            logger.error(f"OpenRouter API error: {e}")
            return "Sorry, I'm having trouble right now. Please try again in a moment."

        choice = response.choices[0]
        msg = choice.message

        # No tool calls — Claude has the final answer
        if not msg.tool_calls:
            return msg.content or "Done."

        # Add the assistant turn (with tool_calls) to working context
        assistant_dict: dict = {"role": "assistant", "content": msg.content or ""}
        assistant_dict["tool_calls"] = [
            {
                "id": tc.id,
                "type": "function",
                "function": {"name": tc.function.name, "arguments": tc.function.arguments},
            }
            for tc in msg.tool_calls
        ]
        working_messages.append(assistant_dict)

        # Execute each tool and feed results back
        for tc in msg.tool_calls:
            name = tc.function.name
            try:
                args = json.loads(tc.function.arguments)
            except Exception:
                args = {}

            logger.info(f"Executing tool: {name} with args: {args}")

            if name == "web_search":
                result = await execute_web_search(args.get("query", ""), args.get("max_results", 6))
            elif name == "fetch_webpage":
                result = await execute_fetch_webpage(args.get("url", ""))
            else:
                result = f"Unknown tool: {name}"

            working_messages.append({
                "role": "tool",
                "tool_call_id": tc.id,
                "content": result,
            })

    return "I completed my research. Ask a follow-up if you need more details."


async def get_or_create_conversation(db: Session, bot_id: int, chat_id: int, chat_title: str = None):
    conv = db.query(Conversation).filter(
        Conversation.bot_id == bot_id,
        Conversation.chat_id == chat_id
    ).first()

    if not conv:
        conv = Conversation(bot_id=bot_id, chat_id=chat_id, chat_title=chat_title, messages=[])
        db.add(conv)
        db.commit()
        db.refresh(conv)
    return conv


def make_message_handler(bot_id: int, system_prompt: str, model: str):
    async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
        if not update.message or not update.message.text:
            return

        chat_id = update.effective_chat.id
        chat_title = update.effective_chat.title or update.effective_chat.first_name or str(chat_id)
        user_text = update.message.text

        # Show typing indicator
        await context.bot.send_chat_action(chat_id=chat_id, action="typing")

        db = SessionLocal()
        try:
            conv = await get_or_create_conversation(db, bot_id, chat_id, chat_title)

            messages = list(conv.messages) if conv.messages else []
            messages.append({"role": "user", "content": user_text})

            # Agentic call — may use web_search / fetch_webpage internally
            reply = await call_claude(messages, system_prompt, model)

            messages.append({"role": "assistant", "content": reply})

            conv.messages = messages[-100:]
            conv.updated_at = datetime.now(timezone.utc)

            bot = db.query(BotModel).filter(BotModel.id == bot_id).first()
            if bot:
                bot.last_active = datetime.now(timezone.utc)

            db.commit()

        except Exception as e:
            logger.error(f"Error handling message for bot {bot_id}: {e}")
            reply = "Sorry, something went wrong. Please try again."
        finally:
            db.close()

        # Telegram message limit is 4096 chars — split if needed
        if len(reply) > 4000:
            for chunk in [reply[i:i+4000] for i in range(0, len(reply), 4000)]:
                await update.message.reply_text(chunk)
        else:
            await update.message.reply_text(reply)

    return handle_message


def make_start_handler(bot_name: str):
    async def handle_start(update: Update, context: ContextTypes.DEFAULT_TYPE):
        await update.message.reply_text(
            f"👋 Hi! I'm {bot_name}, an AI assistant powered by AgentFlow.\n\n"
            "I can search the web, read articles, and help you with research and tasks.\n\n"
            "Just send me a message!"
        )
    return handle_start


async def start_bot(token: str, bot_id: int, bot_name: str, system_prompt: str, model: str):
    """Start a Telegram bot and begin polling."""
    if token in running_bots:
        logger.info(f"Bot {bot_id} already running")
        return True

    try:
        app = Application.builder().token(token).build()
        app.add_handler(CommandHandler("start", make_start_handler(bot_name)))
        app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, make_message_handler(bot_id, system_prompt, model)))

        await app.initialize()
        await app.start()
        await app.updater.start_polling(drop_pending_updates=True)

        running_bots[token] = app
        logger.info(f"Bot {bot_id} (@{bot_name}) started successfully")
        return True
    except Exception as e:
        logger.error(f"Failed to start bot {bot_id}: {e}")
        return False


async def stop_bot(token: str):
    """Stop a running Telegram bot."""
    if token not in running_bots:
        return

    try:
        app = running_bots[token]
        await app.updater.stop()
        await app.stop()
        await app.shutdown()
        del running_bots[token]
        logger.info(f"Bot stopped for token ...{token[-8:]}")
    except Exception as e:
        logger.error(f"Error stopping bot: {e}")


async def validate_telegram_token(token: str) -> dict:
    """Validate a Telegram bot token and return bot info."""
    try:
        bot = Bot(token=token)
        async with bot:
            info = await bot.get_me()
            return {
                "valid": True,
                "username": info.username,
                "name": info.first_name,
                "id": info.id,
            }
    except Exception as e:
        return {"valid": False, "error": str(e)}


async def restore_running_bots():
    """On server startup, re-start all bots that were active in the DB."""
    db = SessionLocal()
    try:
        active_bots = db.query(BotModel).filter(BotModel.is_active == True).all()
        logger.info(f"Restoring {len(active_bots)} active bots...")
        for bot in active_bots:
            asyncio.create_task(
                start_bot(bot.telegram_token, bot.id, bot.bot_name or "AgentFlow Bot", bot.system_prompt, bot.model)
            )
    finally:
        db.close()
