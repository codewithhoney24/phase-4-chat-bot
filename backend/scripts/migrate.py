import os
from sqlmodel import SQLModel, create_engine
from dotenv import load_dotenv

# Models ko import karna zaroori hai taake metadata register ho jaye
from models.conversation import Conversation
from models.finance_task import FinanceTask
from models.message import Message

load_dotenv()

# Neon Serverless DB URL
DATABASE_URL = os.getenv("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL check karen! .env file missing hai.")

# Engine creation with connection pooling for Neon Serverless
engine = create_engine(
    DATABASE_URL, 
    echo=True, # Logs dikhaye ga debugging ke liye
    connect_args={"sslmode": "require"} # Neon DB ke liye zaroori hai
)

def create_db_and_tables():
    """Neon DB mein stateless architecture ke tables create karta hai"""
    print("⏳ Tables create ho rahe hain...")
    try:
        # SQLModel ki metadata use karen jo specs ki requirement hai
        SQLModel.metadata.create_all(engine)
        print("✅ Database tables created successfully!")
    except Exception as e:
        print(f"❌ Error: {e}")

if __name__ == "__main__":
    create_db_and_tables()