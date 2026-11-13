from fastapi import APIRouter, File, HTTPException, UploadFile
from app.api.openapi_test_generation import router as openapi_test_generation_router

from app.schemas.openapi import OpenAPIImportResponse
from app.services.openapi_parser import (
    load_openapi_file,
    parse_openapi_document,
)

router = APIRouter(prefix="/api/ai/openapi", tags=["OpenAPI Import"])

MAX_FILE_SIZE = 5 * 1024 * 1024


@router.post("/import", response_model=OpenAPIImportResponse)
async def import_openapi(file: UploadFile = File(...)):

    try:
        content = await file.read(MAX_FILE_SIZE + 1)

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413, detail="File size exceeds the 5 MB limit"
            )

        if not content:
            raise HTTPException(status_code=400, detail="Uploaded file is empty")

        document = load_openapi_file(content)

        metadata, operations = parse_openapi_document(document)

        if not operations:
            raise HTTPException(
                status_code=422, detail="No supported API operations were found"
            )

        return OpenAPIImportResponse(
            success=True,
            title=metadata["title"],
            version=metadata["version"],
            openapi_version=metadata["openapi_version"],
            total_endpoints=len(operations),
            operations=operations,
        )

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error

    except Exception as error:
        raise HTTPException(
            status_code=500, detail="Unable to import the OpenAPI specification"
        ) from error

    finally:
        await file.close()
