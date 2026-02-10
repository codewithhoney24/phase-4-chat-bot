from fastapi import APIRouter, Depends, HTTPException
from typing import Optional
from sqlalchemy.orm import Session
from models.conversation import Conversation
from models.message import MessageCreate
from services.conversation_service import ConversationService
from services.task_service import TaskService
from core.database import get_db
from core.security import get_current_user
import services.ai_service as ai_service


router = APIRouter()


@router.post("/chat", response_model=dict)
async def chat_endpoint(
    user_id: str,
    message: str,
    conversation_id: Optional[int] = None,
    current_user: str = Depends(get_current_user),
    session: Session = Depends(get_db)
):
    """
    Main endpoint for interacting with the Finance AI assistant.
    Handles conversation creation, message storage, and AI processing.
    """
    # Verify that the authenticated user matches the requested user_id
    if current_user != user_id:
        raise HTTPException(status_code=403, detail="Access denied: Cannot access another user's resources")

    conversation_service = ConversationService(session)
    task_service = TaskService(session)

    # Create or retrieve conversation
    if conversation_id:
        conversation = conversation_service.get_conversation(conversation_id, user_id)
        if not conversation:
            raise HTTPException(status_code=404, detail="Conversation not found")
    else:
        # Use the first part of the message as the conversation title
        title = message[:30] + ("..." if len(message) > 30 else "")
        conversation = conversation_service.create_conversation(user_id, title)

    # Store user message
    user_message = MessageCreate(
        user_id=user_id,
        conversation_id=conversation.id,
        role="user",
        content=message
    )
    conversation_service.add_message(user_message)

    # Get conversation history for stateless processing
    history = conversation_service.get_messages(conversation.id, user_id)
    # Format history for the agent
    formatted_history = [{"role": msg.role, "content": msg.content} for msg in history]

    # Process with AI service using the agent system
    try:
        # Create agent with instructions
        AGENT_INSTRUCTIONS = """
You are a Finance AI. NEVER say the user has 0 tasks or $0 balance without calling
the 'get_finance_stats' or 'list_user_tasks' tools first.
Always sync with the database for every response.
"""
        agent = ai_service.Agent(instructions=AGENT_INSTRUCTIONS)

        # Process message using the agent and tools
        result = await ai_service.Runner.run(
            agent,
            message,
            tools=ai_service.mcp.tools,
            history=formatted_history,
            user_id=user_id
        )

        ai_response_text = result.text

        # Store AI response
        ai_message = MessageCreate(
            user_id=user_id,
            conversation_id=conversation.id,
            role="assistant",
            content=ai_response_text
        )
        conversation_service.add_message(ai_message)

        return {
            "conversation_id": conversation.id,
            "response": ai_response_text
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing message: {str(e)}")


@router.get("/{conversation_id}/messages", response_model=dict)
async def get_conversation_messages(
    user_id: str,
    conversation_id: int,
    current_user: str = Depends(get_current_user),
    session: Session = Depends(get_db)
):
    """
    Get all messages for a specific conversation.
    """
    # Verify that the authenticated user matches the requested user_id
    if current_user != user_id:
        raise HTTPException(status_code=403, detail="Access denied: Cannot access another user's resources")

    conversation_service = ConversationService(session)

    # Get the conversation to ensure it exists and belongs to the user
    conversation = conversation_service.get_conversation(conversation_id, user_id)
    if not conversation:
        raise HTTPException(status_code=404, detail="Conversation not found")

    # Get all messages for this conversation
    messages = conversation_service.get_messages(conversation_id, user_id)

    # Format messages for response
    formatted_messages = [
        {
            "id": msg.id,
            "role": msg.role,
            "content": msg.content,
            "timestamp": msg.created_at.isoformat()
        }
        for msg in messages
    ]

    return {
        "conversation_id": conversation_id,
        "messages": formatted_messages
    }


@router.get("/conversations", response_model=dict)
async def get_user_conversations(
    user_id: str,
    current_user: str = Depends(get_current_user),
    session: Session = Depends(get_db)
):
    """
    Get all conversations for a specific user.
    """
    # Verify that the authenticated user matches the requested user_id
    if current_user != user_id:
        raise HTTPException(status_code=403, detail="Access denied: Cannot access another user's resources")

    conversation_service = ConversationService(session)

    # Get all conversations for this user
    conversations = conversation_service.get_user_conversations(user_id)

    # Format conversations for response
    formatted_conversations = [
        {
            "id": conv.id,
            "title": conv.title or f"Chat {conv.id}",
            "created_at": conv.created_at.isoformat(),
            "updated_at": conv.updated_at.isoformat()
        }
        for conv in conversations
    ]

    return {
        "conversations": formatted_conversations
    }