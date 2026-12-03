from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status

from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.schemas.auth import (
    AuthResponse,
    UserLogin,
    UserProfileUpdate,
    UserPublic,
    UserRegister,
)
from app.services.store import store

router = APIRouter(prefix="/api/auth", tags=["Authentication"])


def _to_public(user: dict) -> UserPublic:
    return UserPublic(
        id=user["id"],
        name=user["name"],
        email=user["email"],
        role=user["role"],
        city=user.get("city", ""),
        address=user.get("address", ""),
    )


@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register_user(payload: UserRegister):
    """Register a new customer account and return a signed JWT access token."""
    clean_email = payload.email.strip().lower()
    if clean_email in store.users:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    new_user = {
        "id": f"cust-{len(store.users) + 1}",
        "name": payload.name.strip(),
        "email": clean_email,
        "role": "customer",
        "city": payload.city.strip(),
        "address": payload.address.strip() or "Add your default delivery address",
        "ordersCount": 0,
        "totalSpent": 0,
        "joinedAt": datetime.utcnow().strftime("%Y-%m-%d"),
        "password_hash": hash_password(payload.password),
    }
    store.users[clean_email] = new_user
    token = create_access_token(
        subject=clean_email, role=new_user["role"], name=new_user["name"]
    )
    return AuthResponse(access_token=token, user=_to_public(new_user))


@router.post("/login", response_model=AuthResponse)
def login_user(payload: UserLogin):
    """Authenticate with email + password and receive a Bearer JWT token."""
    clean_email = payload.email.strip().lower()
    user = store.users.get(clean_email)
    if not user or not verify_password(payload.password, user["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_access_token(
        subject=user["email"], role=user["role"], name=user["name"]
    )
    return AuthResponse(access_token=token, user=_to_public(user))


@router.get("/me", response_model=UserPublic)
def get_my_profile(current_user: dict = Depends(get_current_user)):
    """Return the currently authenticated user's profile."""
    user = store.users.get(current_user["sub"])
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")
    return _to_public(user)


@router.patch("/me", response_model=UserPublic)
def update_my_profile(
    payload: UserProfileUpdate, current_user: dict = Depends(get_current_user)
):
    """Update the authenticated user's display name, city, or default address."""
    user = store.users.get(current_user["sub"])
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    if payload.name is not None:
        user["name"] = payload.name.strip()
    if payload.city is not None:
        user["city"] = payload.city.strip()
    if payload.address is not None:
        user["address"] = payload.address.strip()
    return _to_public(user)
