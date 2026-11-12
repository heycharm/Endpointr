from pydantic import BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(
        min_length=1,
        max_length=5000,
        description="Message or prompt for the AI assistant",
    )


class ChatResponse(BaseModel):
    success: bool
    model: str
    response: str
