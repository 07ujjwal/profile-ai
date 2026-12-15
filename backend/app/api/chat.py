from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from app.rag.generation.generator import generate_answer
from app.services.chat_service import get_chat_history, save_message


router = APIRouter(
    prefix="/api",
    tags=["Chat"],
)


class ChatRequest(BaseModel):
    question: str = Field(
        ...,
        min_length=1,
        max_length=1000,
    )
    session_id: str | None = None


class ChatResponse(BaseModel):
    session_id: str
    question: str
    answer: str


@router.post("/chat", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    session_id = request.session_id or str(uuid4())

    try:
        history = get_chat_history(session_id)

        answer = generate_answer(
            query=request.question,
            history=history,
        )

        save_message(
            session_id=session_id,
            role="user",
            content=request.question,
        )

        save_message(
            session_id=session_id,
            role="assistant",
            content=answer,
        )

        return ChatResponse(
            session_id=session_id,
            question=request.question,
            answer=answer,
        )

    except Exception as e:
        print(f"Chat API Error: {e}")

        raise HTTPException(
            status_code=500,
            detail="An error occurred while generating the answer.",
        ) from e