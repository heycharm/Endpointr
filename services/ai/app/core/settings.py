import os
from pathlib import Path

from dotenv import load_dotenv

# Load the AI service's own environment file.
ENV_FILE = Path(__file__).resolve().parents[2] / ".env"
load_dotenv(ENV_FILE)


class Settings:
    LITELLM_BASE_URL = os.getenv("LITELLM_BASE_URL", "http://localhost:4000/v1")

    LITELLM_MASTER_KEY = os.getenv("LITELLM_MASTER_KEY")

    FAST_MODEL = os.getenv("FAST_MODEL", "endpointr-fast")
    POWERFUL_MODEL = os.getenv("POWERFUL_MODEL", "endpointr-powerful")


settings = Settings()

if not settings.LITELLM_MASTER_KEY:
    raise RuntimeError("LITELLM_MASTER_KEY is missing from services/ai/.env")
