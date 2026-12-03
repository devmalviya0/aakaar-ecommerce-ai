"""Run `python -m app.db.init_db` to create tables and seed initial Aakaar data."""

from app.db.base import Base
from app.db.seed import seed_database
from app.db.session import SessionLocal, engine
import app.models  # noqa: F401


def init_db() -> None:
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
        print("Database initialized and seeded cleanly.")
    finally:
        db.close()


if __name__ == "__main__":
    init_db()
