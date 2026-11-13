import json

from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import ChatPromptTemplate

from app.llm.client import get_fast_llm
from app.schemas.test_generation import (
    TestGenerationRequest,
    TestGenerationResult,
)

parser = PydanticOutputParser(pydantic_object=TestGenerationResult)


prompt = ChatPromptTemplate.from_messages(
    [
        (
            "system",
            """
You are Endpointr, an expert API testing assistant.

Your task is to analyze the supplied API details and generate
high-quality API test cases.

Generate a balanced combination of:

1. Positive test cases
2. Negative test cases
3. Edge cases
4. Security test cases

Rules:

- Generate realistic test scenarios.
- Do not invent API validation rules that were not provided.
- Clearly identify assumptions.
- Use the HTTP method and request structure provided.
- Include expected HTTP status codes.
- Test authentication and authorization where relevant.
- Never assume every API uses the same status codes.
- Keep test data relevant to the supplied endpoint.
- Do not include real credentials or secrets.
- Return exactly the requested maximum number of test cases,
  unless there is insufficient information to do so.
- Do not execute any API requests.

{format_instructions}
        """,
        ),
        (
            "human",
            """
Analyze this API and generate test cases.

API URL:
{endpoint_url}

HTTP METHOD:
{method}

PATH PARAMETERS:
{path_params}

QUERY PARAMETERS:
{query_params}

REQUEST HEADERS:
{request_headers}

REQUEST BODY:
{request_body}

AUTHENTICATION TYPE:
{auth_type}

ADDITIONAL CONTEXT:
{additional_context}

MAXIMUM TEST CASES:
{max_test_cases}
        """,
        ),
    ]
)


async def generate_test_cases(request: TestGenerationRequest) -> TestGenerationResult:

    llm = get_fast_llm()

    chain = prompt | llm | parser

    result = await chain.ainvoke(
        {
            "endpoint_url": str(request.endpoint_url),
            "method": request.method,
            "path_params": json.dumps(request.path_params),
            "query_params": json.dumps(request.query_params),
            "request_headers": json.dumps(request.request_headers),
            "request_body": json.dumps(request.request_body),
            "auth_type": request.auth_type,
            "additional_context": request.additional_context or "None",
            "max_test_cases": request.max_test_cases,
            "format_instructions": parser.get_format_instructions(),
        }
    )

    return result
