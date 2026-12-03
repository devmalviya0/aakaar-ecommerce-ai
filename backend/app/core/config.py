import os
from pathlib import Path
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[2]


def normalize_database_url(raw_url: str) -> str:
    """Ensure postgres:// or postgresql:// URLs use the psycopg v3 SQLAlchemy driver."""
    url = (raw_url or "").strip()
    if url.startswith("postgres://"):
        return "postgresql+psycopg://" + url[len("postgres://"):]
    if url.startswith("postgresql://"):
        return "postgresql+psycopg://" + url[len("postgresql://"):]
    return url


class Settings(BaseSettings):
    """Application settings loaded from environment variables or backend/.env."""

    app_name: str = "Aakaar API"
    app_env: str = "development"
    secret_key: str = "aakaar-dev-secret-change-before-deploy-2026"
    access_token_expire_minutes: int = 120
    cors_origins: str = (
        "http://localhost,http://localhost:80,http://localhost:3000,"
        "http://localhost:5173,http://127.0.0.1:5173"
    )
    admin_email: str = "admin@aakaar.studio"
    admin_password: str = "AakaarAdmin@2026"
    database_url: str = "postgresql+psycopg://aakaar:aakaar_dev_pw@localhost:5432/aakaar_db"
    payment_provider: str = "razorpay"
    razorpay_key_id: str = ""
    stripe_publishable_key: str = ""

    model_config = SettingsConfigDict(
        env_file=str(BASE_DIR / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    @field_validator("database_url", mode="before")
    @classmethod
    def _validate_database_url(cls, value: str) -> str:
        return normalize_database_url(value)

    @property
    def is_serverless(self) -> bool:
        return bool(os.getenv("VERCEL") or os.getenv("VERCEL_ENV"))

    @property
    def cors_origin_list(self) -> list[str]:
        origins = [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]
        for env_key in ("VERCEL_URL", "VERCEL_BRANCH_URL", "VERCEL_PROJECT_PRODUCTION_URL"):
            host = (os.getenv(env_key) or "").strip()
            if host:
                origin = host if host.startswith("http") else f"https://{host}"
                if origin not in origins:
                    origins.append(origin)
        return origins


settings = Settings()
