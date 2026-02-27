from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from database import get_db
from models import User, generate_proxy_token
from auth import verify_google_token, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["auth"])


class GoogleLoginRequest(BaseModel):
    token: str  # Google ID token from frontend


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict


def user_dict(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "name": user.name,
        "picture": user.picture,
        "credits_balance": user.credits_balance,
        "credits_usd": round(user.credits_balance / 100, 2),
    }


@router.post("/google", response_model=AuthResponse)
async def google_login(body: GoogleLoginRequest, db: Session = Depends(get_db)):
    """Verify Google ID token, create user with $15 free credits, return JWT."""
    info = await verify_google_token(body.token)

    google_id = info.get("sub")
    email = info.get("email")
    name = info.get("name")
    picture = info.get("picture")

    if not google_id or not email:
        raise HTTPException(status_code=400, detail="Invalid Google token data")

    user = db.query(User).filter(User.google_id == google_id).first()
    if not user:
        # New user — gets $15 free credits + a proxy token
        user = User(
            google_id=google_id,
            email=email,
            name=name,
            picture=picture,
            credits_balance=1500,           # $15 free
            llm_proxy_token=generate_proxy_token(),
        )
        db.add(user)
        db.commit()
        db.refresh(user)
    else:
        # Update name/picture; ensure proxy token exists (backfill for old accounts)
        user.name = name
        user.picture = picture
        if not user.llm_proxy_token:
            user.llm_proxy_token = generate_proxy_token()
        db.commit()

    token = create_access_token(user.id)
    return {
        "access_token": token,
        "token_type": "bearer",
        "user": user_dict(user),
    }


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return user_dict(current_user)
