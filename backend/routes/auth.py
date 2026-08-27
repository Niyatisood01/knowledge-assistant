from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from sqlalchemy.orm import Session

from backend.database.connection import SessionLocal
from backend.database.crud import create_user, get_user_by_email

from backend.auth.security import verify_password
from backend.auth.jwt_handler import create_access_token
from backend.auth.dependencies import get_current_user

router = APIRouter()


class SignupRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

@router.post("/signup")
def signup(user: SignupRequest):
    db: Session = SessionLocal()

    existing_user = get_user_by_email(db, user.email)

    if existing_user:
        db.close()
        raise HTTPException(status_code=400, detail="Email already registered")

    new_user = create_user(
        db,
        user.name,
        user.email,
        user.password
    )

    db.close()

    return {
        "message": "User created successfully",
        "user_id": new_user.id
    }

@router.post("/login")
def login(user: LoginRequest):
    db: Session = SessionLocal()

    # Check if user exists
    existing_user = get_user_by_email(db, user.email)

    if not existing_user:
        db.close()
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Verify password
    if not verify_password(user.password, existing_user.password):
        db.close()
        raise HTTPException(status_code=401, detail="Invalid email or password")

    # Create JWT token
    access_token = create_access_token(
        {"sub": existing_user.email}
    )

    db.close()

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }

@router.get("/me")
def get_me(current_user=Depends(get_current_user)):
    return {
        "message": "You are authenticated!",
        "user": current_user
    }