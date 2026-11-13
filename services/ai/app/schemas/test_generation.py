from typing import Any, Literal

from pydantic import BaseModel, Field, HttpUrl

HttpMethod = Literal["GET", "POST", "PUT", "PATCH", "DELETE"]

TestCategory = Literal["positive", "negative", "edge", "security"]


class TestGenerationRequest(BaseModel):
    endpoint_url: HttpUrl
    method: HttpMethod

    path_params: dict[str, Any] = Field(default_factory=dict)
    query_params: dict[str, Any] = Field(default_factory=dict)
    request_headers: dict[str, str] = Field(default_factory=dict)

    request_body: dict[str, Any] | list[Any] | None = None

    auth_type: Literal["none", "bearer", "api_key", "basic", "other"] = "none"

    additional_context: str | None = None

    max_test_cases: int = Field(default=8, ge=1, le=20)


class ExecutableTestData(BaseModel):
    path_params: dict[str, Any] = Field(default_factory=dict)

    query_params: dict[str, Any] = Field(default_factory=dict)

    headers: dict[str, str] = Field(default_factory=dict)

    body: dict[str, Any] | list[Any] | None = None


class GeneratedTestCase(BaseModel):
    name: str
    category: TestCategory
    description: str

    test_data: ExecutableTestData = Field(default_factory=ExecutableTestData)

    expected_status_codes: list[int]

    expected_behavior: str

    priority: Literal["low", "medium", "high", "critical"]


class TestGenerationResult(BaseModel):
    summary: str
    test_cases: list[GeneratedTestCase]


class TestGenerationResponse(BaseModel):
    success: bool
    model: str
    summary: str
    total_test_cases: int
    test_cases: list[GeneratedTestCase]
