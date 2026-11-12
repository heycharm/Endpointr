from langchain_openai import ChatOpenAI

from app.core.settings import settings


def get_fast_llm() -> ChatOpenAI:
    return ChatOpenAI(
        model=settings.FAST_MODEL,
        api_key=settings.LITELLM_MASTER_KEY,
        base_url=settings.LITELLM_BASE_URL,
        temperature=0.2,
        timeout=60,
        max_retries=2,
    )


def get_powerful_llm() -> ChatOpenAI:
    return ChatOpenAI(
        model=settings.POWERFUL_MODEL,
        api_key=settings.LITELLM_MASTER_KEY,
        base_url=settings.LITELLM_BASE_URL,
        temperature=0.2,
        timeout=60,
        max_retries=2,
    )
