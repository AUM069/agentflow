from sqlalchemy import Column, Integer, String, Boolean, Text, DateTime, ForeignKey, BigInteger, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from database import Base
import secrets


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    google_id = Column(String, unique=True, nullable=False, index=True)
    email = Column(String, unique=True, nullable=False, index=True)
    name = Column(String)
    picture = Column(String)
    credits_balance = Column(Integer, default=1500, nullable=False)   # cents — 1500 = $15 free
    llm_proxy_token = Column(String, unique=True, nullable=True)       # unique token OpenClaw uses to call our proxy
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    bots = relationship("Bot", back_populates="owner", cascade="all, delete-orphan")
    credit_transactions = relationship("CreditTransaction", back_populates="user", cascade="all, delete-orphan")


class Bot(Base):
    __tablename__ = "bots"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    telegram_token = Column(String, unique=True, nullable=False)
    bot_username = Column(String)
    bot_name = Column(String)
    model = Column(String, default="anthropic/claude-sonnet-4-6")
    system_prompt = Column(Text, default="You are a helpful AI assistant. Be concise and friendly.")
    is_active = Column(Boolean, default=False)
    container_id = Column(String, nullable=True)   # Docker container ID or process PID
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    last_active = Column(DateTime)

    owner = relationship("User", back_populates="bots")
    conversations = relationship("Conversation", back_populates="bot", cascade="all, delete-orphan")


class Conversation(Base):
    __tablename__ = "conversations"

    id = Column(Integer, primary_key=True, index=True)
    bot_id = Column(Integer, ForeignKey("bots.id"), nullable=False)
    chat_id = Column(BigInteger, nullable=False)
    chat_title = Column(String)
    messages = Column(JSON, default=list)
    updated_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    bot = relationship("Bot", back_populates="conversations")


class CreditTransaction(Base):
    __tablename__ = "credit_transactions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    amount = Column(Integer, nullable=False)        # negative = spend, positive = topup
    description = Column(String)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    user = relationship("User", back_populates="credit_transactions")


def generate_proxy_token() -> str:
    return secrets.token_urlsafe(32)
