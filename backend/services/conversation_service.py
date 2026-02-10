from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import and_, desc
from models.conversation import Conversation, ConversationCreate
from models.message import Message, MessageCreate
from core.database import get_db
from datetime import datetime, timedelta

class ConversationService:
    def __init__(self, session: Session):
        self.session = session

    # 1. 30 Days History Filtering
    def get_recent_conversations(self, user_id: str, days: int = 30) -> List[Conversation]:
        """Sirf pichle 30 din ki chat history uthaye ga"""
        threshold = datetime.utcnow() - timedelta(days=days)
        return self.session.query(Conversation).filter(
            and_(
                Conversation.user_id == user_id,
                Conversation.updated_at >= threshold
            )
        ).order_by(desc(Conversation.updated_at)).all()

    # 2. Smart Thread Resuming
    def get_or_create_conversation(self, user_id: str, conversation_id: Optional[int] = None) -> Conversation:
        """Agar ID mojud hai toh purani chat resume kare ga, warna nayi thread banaye ga"""
        if conversation_id:
            conv = self.get_conversation(conversation_id, user_id)
            if conv:
                return conv
        return self.create_conversation(user_id, title=f"Chat {datetime.now().strftime('%H:%M')}")

    # 3. Enhanced Message Persistence (Stateless Sync)
    def add_message(self, user_id: str, conversation_id: int, role: str, content: str) -> Message:
        """Message save karne ke sath Conversation ki 'updated_at' field ko refresh kare ga"""
        try:
            message = Message(
                user_id=user_id,
                conversation_id=conversation_id,
                role=role,
                content=content
            )
            self.session.add(message)

            # Conversation ka timestamp update karen taake wo sidebar mein upar aaye
            conversation = self.session.query(Conversation).get(conversation_id)
            if conversation:
                conversation.updated_at = datetime.utcnow()

            self.session.commit()
            self.session.refresh(message)
            return message
        except Exception as e:
            self.session.rollback()
            raise e

    # 4. Cleanup Feature (Optional)
    def delete_old_conversations(self, user_id: str, days: int = 30):
        """30 din se purani chats ko auto-delete karne ke liye"""
        threshold = datetime.utcnow() - timedelta(days=days)
        self.session.query(Conversation).filter(
            and_(Conversation.user_id == user_id, Conversation.created_at < threshold)
        ).delete()
        self.session.commit()

    def create_conversation(self, user_id: str, title: str = "New Chat") -> Conversation:
        """Create a new conversation"""
        try:
            conversation = Conversation(user_id=user_id, title=title)
            self.session.add(conversation)
            self.session.commit()
            self.session.refresh(conversation)
            return conversation
        except Exception as e:
            self.session.rollback()
            raise e

    def get_conversation(self, conversation_id: int, user_id: str) -> Conversation:
        """Get a specific conversation for a user"""
        try:
            conversation = self.session.query(Conversation).filter(
                and_(Conversation.id == conversation_id, Conversation.user_id == user_id)
            ).first()
            return conversation
        except Exception as e:
            raise e

    def add_message_from_model(self, message_create: MessageCreate) -> Message:
        """Add a message to a conversation from MessageCreate model"""
        try:
            message = Message(
                user_id=message_create.user_id,
                conversation_id=message_create.conversation_id,
                role=message_create.role,
                content=message_create.content
            )
            self.session.add(message)
            self.session.commit()
            self.session.refresh(message)
            return message
        except Exception as e:
            self.session.rollback()
            raise e

    def get_messages(self, conversation_id: int, user_id: str) -> List[Message]:
        """Get all messages for a conversation"""
        try:
            messages = self.session.query(Message).filter(
                and_(Message.conversation_id == conversation_id, Message.user_id == user_id)
            ).order_by(Message.created_at).all()
            return messages
        except Exception as e:
            raise e

    def get_user_conversations(self, user_id: str) -> List[Conversation]:
        """Get all conversations for a user"""
        try:
            conversations = self.session.query(Conversation).filter(
                Conversation.user_id == user_id
            ).order_by(Conversation.updated_at.desc()).all()
            return conversations
        except Exception as e:
            raise e