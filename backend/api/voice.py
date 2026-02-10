from fastapi import APIRouter, Depends, HTTPException
from typing import Optional
from sqlalchemy.orm import Session
from models.conversation import Conversation
from models.message import MessageCreate
from services.conversation_service import ConversationService
from services.task_service import TaskService
from services.voice_service import VoiceRequest, VoiceResponse, process_voice_request, transcribe_audio, synthesize_speech
from core.database import get_db
from core.security import get_current_user


router = APIRouter()


@router.post("/voice", response_model=VoiceResponse)
async def voice_endpoint(
    voice_request: VoiceRequest,
    current_user: str = Depends(get_current_user),
    session: Session = Depends(get_db)
):
    """
    Main endpoint for voice interactions with the Finance AI assistant.
    Handles speech-to-text, AI processing, and text-to-speech.
    """
    # Verify that the authenticated user matches the requested user_id
    if current_user != voice_request.user_id:
        raise HTTPException(status_code=403, detail="Access denied: Cannot access another user's resources")

    conversation_service = ConversationService(session)
    task_service = TaskService(session)

    try:
        # Process the voice request
        response = await process_voice_request(
            voice_request=voice_request,
            conversation_service=conversation_service,
            task_service=task_service
        )
        
        # Store user message (transcribed text)
        user_message = MessageCreate(
            user_id=voice_request.user_id,
            conversation_id=response.conversation_id,
            role="user",
            content=await transcribe_audio(voice_request.audio_data, voice_request.language)
        )
        conversation_service.add_message(user_message)

        # Store AI response
        ai_message = MessageCreate(
            user_id=voice_request.user_id,
            conversation_id=response.conversation_id,
            role="assistant",
            content=response.text
        )
        conversation_service.add_message(ai_message)

        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error processing voice request: {str(e)}")


@router.post("/speech-to-text", response_model=dict)
async def speech_to_text_endpoint(
    audio_data: str,  # Base64 encoded audio
    language: str = "en-US",
    current_user: str = Depends(get_current_user)
):
    """
    Endpoint to convert speech to text.
    """
    try:
        text = await transcribe_audio(audio_data, language)
        return {"text": text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error in speech-to-text conversion: {str(e)}")


@router.post("/text-to-speech", response_model=dict)
async def text_to_speech_endpoint(
    text: str,
    language: str = "en-US",
    voice: str = "default",
    current_user: str = Depends(get_current_user)
):
    """
    Endpoint to convert text to speech.
    """
    try:
        audio = await synthesize_speech(text, language, voice)
        return {"audio": audio}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error in text-to-speech conversion: {str(e)}")