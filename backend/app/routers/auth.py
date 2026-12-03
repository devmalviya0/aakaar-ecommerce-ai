from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.session import get_db
from app.models.user import User
from app.schemas.auth import (
    AuthResponse,
    UserLogin,
    UserProfileUpdate,
    UserPublic,
    UserRegister,
)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegister, db: Session = Depends(get_db)):
    """Register a new customer account in PostgreSQL and return a JWT token."""
    clean_email = payload.email.strip().lower()
    if db.query(User).filter(User.email == clean_email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    total_users = db.query(User).count()
    new_user = User(
        id=f"cust-{total_users + 1}-{int(datetime.now(timezone.utc).timestamp())}",
        name=payload.name.strip(),
        email=clean_email,
        password_hash=hash_password(payload.password),
        role="customer",
        city=payload.city.strip(),
        address=payload.address.strip() or "Add your default delivery address",
        orders_count=0,
        total_spent=0,
        joined_at=datetime.now(timezone.utc).strftime("%Y-%m-%d"),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token(
        subject=new_user.email, role=new_user.role, name=new_user.name
    )
    return AuthResponse(access_token=token, user=UserPublic(**new_user.to_public_dict()))


@router.post("/login", response_model=AuthResponse)
def login_user(payload: UserLogin, db: Session = Depends(get_db)):
    """Authenticate against database user records and return a Bearer JWT token."""
    clean_email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == clean_email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(subject=user.email, role=user.role, name=user.name)
    return AuthResponse(access_token=token, user=UserPublic(**user.to_public_dict()))


@router.get("/me", response_model=UserPublic)
def get_my_profile(
    current_user: dict = Depends(get_current_user), db: Session = Depends(get_db)
):
    """Return the authenticated user's profile from the database."""
    user = db.query(User).filter(User.email == current_user["sub"]).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return UserPublic(**user.to_public_dict())


@router.patch("/me", response_model=UserPublic)
def update_my_profile(
    payload: UserProfileUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Persist profile edits (name, city, default address) to the database."""
    user = db.query(User).filter(User.email == current_user["sub"]).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    if payload.name is not None:
        user.name = payload.name.strip()
    if payload.city is not None:
        user.city = payload.city.strip()
    if payload.address is not None:
        user.address = payload.address.strip()

    db.commit()
    db.refresh(user)
    return UserPublic(**user.to_public_dict())
