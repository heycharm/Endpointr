from fastapi import APIRouter, HTTPException

from app.schemas.test_generation import (
    TestGenerationRequest,
    TestGenerationResponse,
)

from app.services.test_generator import generate_test_cases

router = APIRouter(prefix="/api/ai", tags=["AI Test Generation"])


@router.post("/generate-test-cases", response_model=TestGenerationResponse)
async def generate_tests(request: TestGenerationRequest):

    try:
        result = await generate_test_cases(request)

        return TestGenerationResponse(
            success=True,
            model="endpointr-fast",
            summary=result.summary,
            total_test_cases=len(result.test_cases),
            test_cases=result.test_cases,
        )

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Test generation failed: {str(error)}",
        ) from error
