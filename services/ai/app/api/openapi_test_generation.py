from fastapi import APIRouter, File, Form, HTTPException, UploadFile

from app.schemas.openapi import OpenAPIImportResponse
from app.schemas.test_generation import TestGenerationResponse

from app.services.openapi_parser import load_openapi_file, parse_openapi_document

from app.services.openapi_test_generator import generate_openapi_test_cases

router = APIRouter(prefix="/api/ai/openapi", tags=["OpenAPI Test Generation"])

MAX_FILE_SIZE = 5 * 1024 * 1024


@router.post("/generate-test-cases", response_model=TestGenerationResponse)
async def generate_tests_from_openapi(
    file: UploadFile = File(...),
    operation_id: str = Form(...),
    max_test_cases: int = Form(8),
):
    try:
        if not 1 <= max_test_cases <= 20:
            raise HTTPException(
                status_code=422, detail="max_test_cases must be between 1 and 20"
            )

        content = await file.read(MAX_FILE_SIZE + 1)

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413, detail="File size exceeds the 5 MB limit"
            )

        if not content:
            raise HTTPException(status_code=400, detail="Uploaded file is empty")

        document = load_openapi_file(content)
        metadata, operations = parse_openapi_document(document)

        selected_operation = next(
            (
                operation
                for operation in operations
                if operation.operation_id == operation_id
            ),
            None,
        )

        if not selected_operation:
            raise HTTPException(
                status_code=404, detail=f"Operation '{operation_id}' was not found"
            )

        servers = document.get("servers", [])
        server_url = servers[0].get("url", "") if servers else ""

        result = await generate_openapi_test_cases(
            api_title=metadata["title"],
            openapi_version=metadata["openapi_version"],
            operation=selected_operation,
            server_url=server_url,
            max_test_cases=max_test_cases,
        )

        return TestGenerationResponse(
            success=True,
            model="endpointr-fast",
            summary=result.summary,
            total_test_cases=len(result.test_cases),
            test_cases=result.test_cases,
        )

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    except Exception as error:
        raise HTTPException(
            status_code=502, detail=f"OpenAPI test generation failed: {str(error)}"
        ) from error

    finally:
        await file.close()
