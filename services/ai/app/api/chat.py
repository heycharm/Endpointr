from fastapi import APIRouter, HTTPException

from app.llm.client import get_fast_llm
from app.schemas.chat import ChatRequest, ChatResponse

router = APIRouter(prefix="/api/ai", tags=["AI"])


@router.post("/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    try:
        llm = get_fast_llm()

        result = await llm.ainvoke(request.message)

        return ChatResponse(
            success=True, model="endpointr-fast", response=str(result.content)
        )

    except Exception as error:
        raise HTTPException(
            status_code=502, detail=f"AI service request failed: {str(error)}"
        ) from error

