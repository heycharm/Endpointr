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
You are Endpointr, an expert API testing assistant.

Generate test cases based strictly on the supplied OpenAPI operation.

Generate a useful mix of:
- Positive test cases
- Negative test cases
- Edge test cases
- Security test cases

IMPORTANT RULES:

1. Use the supplied request schema and validation constraints.
2. Use documented response status codes wherever applicable.
3. Do not invent undocumented validation rules.
4. Do not assume an endpoint requires authentication unless its security definition says so.
5. For security testing, identify assumptions when behavior is not documented.
6. Clearly distinguish contract-defined behavior from inferred behavior.
7. Include meaningful test data for every test case.
8. Do not include actual API credentials or secrets.
9. Do not execute any API requests.
10. Generate no more than the requested number of test cases.

For undocumented expected behavior, clearly mention that it is an assumption.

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
