from core.database import engine
from models.finance_task import FinanceTask
from sqlmodel import Session, select, func
from typing import Dict, Any
import asyncio

# Mock tool decorator since mcp is not available
def tool():
    def decorator(func):
        return func
    return decorator

@tool()
async def get_finance_stats(user_id: str) -> Dict[str, float]:
    """Real numbers fetch karta hai taake $0.00 na aaye."""
    with Session(engine) as session:
        # Real calculation from Neon DB
        income_result = session.exec(
            select(func.sum(FinanceTask.amount))
            .where(FinanceTask.user_id == user_id, FinanceTask.category == "Income")
        ).one()
        income = float(income_result) if income_result is not None else 0.0

        expense_result = session.exec(
            select(func.sum(FinanceTask.amount))
            .where(FinanceTask.user_id == user_id, FinanceTask.category == "Expense")
        ).one()
        expense = float(expense_result) if expense_result is not None else 0.0

        savings_result = session.exec(
            select(func.sum(FinanceTask.amount))
            .where(FinanceTask.user_id == user_id, FinanceTask.category == "Savings")
        ).one()
        savings = float(savings_result) if savings_result is not None else 0.0

        return {
            "total_income": income,
            "total_expense": expense,
            "total_savings": savings,
            "balance": income - expense - savings
        }

@tool()
async def list_user_tasks(user_id: str) -> list:
    """AI ab is tool se dashboard ke tasks dekh sakega."""
    with Session(engine) as session:
        statement = select(FinanceTask).where(FinanceTask.user_id == user_id)
        tasks = session.exec(statement).all()
        return [t.model_dump() for t in tasks]


# Simple AI response processor (placeholder until we have proper agent implementation)
async def process_chat_message(user_id: str, conversation_id: int, message: str, conversation_service, task_service):
    """Process chat message with finance-aware AI"""
    # Get conversation history
    messages = conversation_service.get_messages(conversation_id, user_id)
    history = [{"role": msg.role, "content": msg.content} for msg in messages[:-1]]  # Exclude current message

    # Check if message requires finance stats or task listing
    lower_msg = message.lower()

    if "balance" in lower_msg or "finance" in lower_msg or "summary" in lower_msg:
        stats = await get_finance_stats(user_id)
        response_text = f"Here's your financial summary:\n\n"
        response_text += f"Total Income: ${stats['total_income']:.2f}\n"
        response_text += f"Total Expenses: ${stats['total_expense']:.2f}\n"
        response_text += f"Total Savings: ${stats['total_savings']:.2f}\n"
        response_text += f"Balance: ${stats['balance']:.2f}"
        return type('obj', (object,), {'response_text': response_text, 'tool_calls': []})()

    elif "task" in lower_msg or "show" in lower_msg:
        tasks = await list_user_tasks(user_id)
        if tasks:
            response_text = f"You have {len(tasks)} tasks:\n\n"
            for i, task in enumerate(tasks[:5], 1):  # Show first 5 tasks
                status = "Completed" if task['completed'] else "Pending"
                response_text += f"{i}. {task['title']} - {status} ({task['category']})"
                if task['amount']:
                    response_text += f" - ${task['amount']}"
                response_text += "\n"
        else:
            response_text = "You don't have any tasks yet. Would you like to add one?"

        return type('obj', (object,), {'response_text': response_text, 'tool_calls': []})()

    else:
        # Default response for other queries
        response_text = f"I'm your Finance AI assistant. I can help you manage your finances and tasks. "
        response_text += f"You can ask me about your financial summary, tasks, or add new items."

        return type('obj', (object,), {'response_text': response_text, 'tool_calls': []})()


# Placeholder Agent and Runner classes until proper implementation
class Agent:
    def __init__(self, *, instructions: str):
        self.instructions = instructions


class Runner:
    @staticmethod
    async def run(agent, message, *, tools, history, user_id=None):
        # In a real implementation, this would connect to an LLM
        # and use the tools to process the message with the agent's instructions
        # For now, we'll implement a basic logic that follows the instructions

        # Check if user_id is provided, otherwise use a default
        if user_id is None:
            user_id = "dummy_user_id"  # This should ideally not happen in a real implementation

        # Check if the message requires finance stats or task listing
        lower_msg = message.lower()

        if "balance" in lower_msg or "finance" in lower_msg or "summary" in lower_msg:
            # Call the get_finance_stats tool
            stats = await get_finance_stats(user_id)
            response_text = f"Here's your financial summary:\n\n"
            response_text += f"Total Income: ${stats['total_income']:.2f}\n"
            response_text += f"Total Expenses: ${stats['total_expense']:.2f}\n"
            response_text += f"Total Savings: ${stats['total_savings']:.2f}\n"
            response_text += f"Balance: ${stats['balance']:.2f}"
            return type('obj', (object,), {'text': response_text})

        elif "task" in lower_msg or "show" in lower_msg:
            # Call the list_user_tasks tool
            tasks = await list_user_tasks(user_id)
            if tasks:
                response_text = f"You have {len(tasks)} tasks:\n\n"
                for i, task in enumerate(tasks[:5], 1):  # Show first 5 tasks
                    status = "Completed" if task['completed'] else "Pending"
                    response_text += f"{i}. {task['title']} - {status} ({task['category']})"
                    if task['amount']:
                        response_text += f" - ${task['amount']}"
                    response_text += "\n"
            else:
                response_text = "You don't have any tasks yet. Would you like to add one?"

            return type('obj', (object,), {'text': response_text})

        else:
            # Default response for other queries
            response_text = f"I'm your Finance AI assistant. I can help you manage your finances and tasks. "
            response_text += f"You can ask me about your financial summary, tasks, or add new items."

            return type('obj', (object,), {'text': response_text})