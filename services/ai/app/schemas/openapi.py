from typing import Any

from pydantic import BaseModel, Field


class OpenAPIParameter(BaseModel):
    name: str
    location: str
    required: bool = False
    description: str | None = None
    schema_definition: dict[str, Any] = Field(default_factory=dict)


class OpenAPIOperation(BaseModel):
    operation_id: str | None = None
    method: str
    path: str
    summary: str | None = None
    description: str | None = None

    parameters: list[OpenAPIParameter] = Field(default_factory=list)

    request_body: dict[str, Any] | None = None

    responses: dict[str, Any] = Field(default_factory=dict)

    security: list[dict[str, Any]] = Field(default_factory=list)


class OpenAPIImportResponse(BaseModel):
    success: bool
    title: str
    version: str
    openapi_version: str
    total_endpoints: int
    operations: list[OpenAPIOperation]
