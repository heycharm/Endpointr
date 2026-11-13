import json

from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import ChatPromptTemplate

from app.llm.client import get_fast_llm
from app.schemas.test_generation import TestGenerationResult
from app.schemas.openapi import OpenAPIOperation


parser = PydanticOutputParser(pydantic_object=TestGenerationResult)

prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            """

TEST DATA FORMAT:

Every generated test case must use this exact structure:

{{
  "path_params": {{}},
  "query_params": {{}},
  "headers": {{}},
  "body": null
}}

Rules:

1. Put path parameter values inside path_params.
2. Put query parameter values inside query_params.
3. Put request headers inside headers.
4. Put the request payload inside body.
5. For GET requests without a request body, use null for body.
6. Generate test data compatible with the supplied OpenAPI operation.
7. For negative tests, deliberately violate the relevant documented constraint.
8. For authentication tests, use missing or invalid placeholder credentials.
   Never generate real credentials.
9. Do not put path parameters inside the body.
10. Do not invent additional API parameters.


{format_instructions}
        """,
        ),
        (
            "human",
            """
Generate test cases for this OpenAPI operation.

API TITLE:
{api_title}

OPENAPI VERSION:
{openapi_version}

OPERATION:
{operation}

SERVER URL:
{server_url}

MAXIMUM TEST CASES:
{max_test_cases}
        """,
        ),
    ]
)


async def generate_openapi_test_cases(
    api_title: str,
    openapi_version: str,
    operation: OpenAPIOperation,
    server_url: str,
    max_test_cases: int,
) -> TestGenerationResult:

    llm = get_fast_llm()

    operation_data = operation.model_dump(mode="json", exclude_none=True)

    chain = prompt | llm | parser

    result = await chain.ainvoke(
        {
            "api_title": api_title,
            "openapi_version": openapi_version,
            "operation": json.dumps(operation_data, indent=2),
            "server_url": server_url,
            "max_test_cases": max_test_cases,
            "format_instructions": parser.get_format_instructions(),
        }
    )

    return result
