from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from passlib.context import CryptContext
from jose import jwt, JWTError
import os
from datetime import datetime, timedelta

from database.connection import get_db, AdminModel

router = APIRouter()
bearer = HTTPBearer()

SECRET_KEY = os.getenv("JWT_SECRET", "neuralid-super-secret-key")
ALGORITHM = "HS256"
EXPIRY_HRS = int(os.getenv("JWT_EXPIRY_HRS", "24"))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


class LoginRequest(BaseModel):
    email: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int
    admin: dict


def create_token(payload: dict) -> str:
    data = payload.copy()
    data["exp"] = datetime.utcnow() + timedelta(hours=EXPIRY_HRS)
    return jwt.encode(data, SECRET_KEY, algorithm=ALGORITHM)


def verify_token(creds: HTTPAuthorizationCredentials = Depends(bearer)) -> dict:
    try:
        return jwt.decode(creds.credentials, SECRET_KEY, algorithms=[ALGORITHM])
    except JWTError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")


@router.post("/login", response_model=TokenResponse)
async def login(body: LoginRequest, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(AdminModel).where(AdminModel.email == body.email))
    admin = result.scalar_one_or_none()

    if not admin or not pwd_context.verify(body.password, admin.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = create_token({"sub": admin.email, "id": admin.id, "name": admin.name})

    return TokenResponse(
        access_token=token,
        expires_in=EXPIRY_HRS * 3600,
        admin={
            "id": admin.id,
            "email": admin.email,
            "name": admin.name,
        },
    )


@router.get("/me")
async def me(payload: dict = Depends(verify_token)):
    return {
        "email": payload["sub"],
        "name": payload.get("name"),
        "id": payload["id"],
    }


@router.post("/logout")
async def logout():
    return {"message": "Logged out"}