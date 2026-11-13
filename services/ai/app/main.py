from datetime import datetime, timezone

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.chat import router as chat_router
from app.api.test_generation import router as test_generation_router
from app.api.openapi import router as openapi_router
from app.api.openapi_test_generation import router as openapi_test_generation_router

app = FastAPI(
    title="Endpointr AI Service",
    description="AI-powered API testing and debugging service",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:5000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
async def root():
    return {"success": True, "message": "Welcome to Endpointr AI Service"}


@app.get("/health")
async def health():
    return {
        "success": True,
        "service": "ai",
        "message": "Endpointr AI Service is running",
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }


app.include_router(chat_router)
app.include_router(test_generation_router)
app.include_router(openapi_router)
app.include_router(openapi_test_generation_router)
