from sqlmodel import SQLModel, Field
from datetime import datetime
from typing import Optional
from enum import Enum

# Category Enum definition
class CategoryEnum(str, Enum):
    Income = "Income"
    Expense = "Expense"
    Savings = "Savings"
    Investment = "Investment"
    Bill = "Bill"
    Debt = "Debt"
    Education = "Education"
    Health = "Health"
    Entertainment = "Entertainment"

# SQLModel database table design
class FinanceTask(SQLModel, table=True):
    __tablename__ = "finance_task"

    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: str = Field(index=True)
    title: str = Field(nullable=False)
    description: Optional[str] = Field(default=None)
    category: CategoryEnum = Field(nullable=False)
    amount: Optional[float] = Field(default=None)
    due_date: Optional[datetime] = Field(default=None)
    completed: bool = Field(default=False)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

# API Validation Models
class FinanceTaskCreate(SQLModel):
    user_id: str
    title: str
    category: CategoryEnum
    description: Optional[str] = None
    amount: Optional[float] = None
    due_date: Optional[datetime] = None

class FinanceTaskRead(FinanceTaskCreate):
    id: int
    completed: bool
    created_at: datetime
    updated_at: datetime