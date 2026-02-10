from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional, List

# Conversation Table Definition
class Conversation(SQLModel, table=True):
    __tablename__ = "conversation"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    title: str = Field(default="New Chat")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(
        default_factory=datetime.utcnow,
        sa_column_kwargs={"onupdate": datetime.utcnow}
    )

# API Validation Models taake ChatKit UI thread manage kar sake
class ConversationCreate(SQLModel):
    user_id: str
    title: Optional[str] = "New Chat"

class ConversationRead(SQLModel):
    id: int
    user_id: str
    title: str
    created_at: datetime
    updated_at: datetime