from pathlib import Path
from pydantic_settings import BaseSettings, SettingsConfigDict

BASE_DIR = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    """Application settings loaded from environment variables or backend/.env."""

    app_name: str = "Aakaar API"
    app_env: str = "development"
    secret_key: str = "aakaar-dev-secret-change-before-deploy-2026"
    access_token_expire_minutes: int = 120
    cors_origins: str = "http://localhost,http://localhost:80,http://localhost:3000,http://localhost:5173,http://127.0.0.1:5173"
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

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


settings = Settings()
