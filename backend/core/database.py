from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from core.config import settings
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Force SQLite for local development
# Check if we're in a Docker environment by looking for specific indicators
is_docker_env = os.path.exists('/.dockerenv') or os.environ.get('IS_DOCKER', False)

# Create the database engine
if is_docker_env:
    # Use PostgreSQL when running in Docker
    db_url = os.getenv("DATABASE_URL") or settings.database_url
    if db_url:
        engine = create_engine(db_url, echo=True)
    else:
        # Fallback to SQLite if no DATABASE_URL is provided even in Docker
        database_path = os.path.join(os.path.dirname(__file__), "..", "finance_todo_dev.db")
        engine = create_engine(f"sqlite:///{database_path}", echo=True)
else:
    # Always use SQLite for local development
    database_path = os.path.join(os.path.dirname(__file__), "..", "finance_todo_dev.db")
    engine = create_engine(f"sqlite:///{database_path}", echo=True)

# Create a SessionLocal class
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create a Base class for declarative models
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()