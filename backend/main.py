from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from dotenv import load_dotenv
import logging
import os

load_dotenv()

from database import engine, Base, SessionLocal
import models  # ensure all models are registered
import openclaw_manager
from routers import auth_router, bots_router
from routers.llm_proxy_router import router as llm_proxy_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
logger = logging.getLogger(__name__)

FRONTEND_URL = os.getenv("FRONTEND_URL", "http://localhost:5173")


@asynccontextmanager
async def lifespan(app: FastAPI):
    logger.info("Starting AgentFlow backend...")
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables ready")

    # Restore all active OpenClaw instances
    await openclaw_manager.restore_all(SessionLocal)

    yield

    # Graceful shutdown — stop all running OpenClaw processes
    logger.info("Shutting down, stopping all OpenClaw instances...")
    for user_id in list(openclaw_manager.running_processes.keys()):
        await openclaw_manager.stop_openclaw(user_id)
    logger.info("All instances stopped")


app = FastAPI(
    title="AgentFlow API",
    version="2.0.0",
    description="Deploy OpenClaw AI agents to Telegram in under 1 minute",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000", FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Content-Type", "Authorization", "Accept"],
)

app.include_router(auth_router.router, prefix="/api")
app.include_router(bots_router.router, prefix="/api")
app.include_router(llm_proxy_router, prefix="")   # /llm-proxy/{token}/v1/...


@app.get("/health")
def health_check():
    return {
        "status": "ok",
        "running_instances": len(openclaw_manager.running_processes),
    }
