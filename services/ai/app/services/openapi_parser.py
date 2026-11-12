from typing import Any

import yaml

from fastapi import HTTPException

from app.schemas.openapi import (
    OpenAPIParameter,
    OpenAPIOperation,
)

SUPPORTED_METHODS = {
    "get",
    "post",
    "put",
    "patch",
    "delete",
    "options",
    "head",
    "trace",
}


def resolve_refs(value: Any, document: dict, depth: int = 0) -> Any:
    """
    Resolve local JSON references such as:
    #/components/schemas/User
    """

    if depth > 20:
        raise ValueError("Maximum $ref resolution depth exceeded")

    if isinstance(value, list):
        return [resolve_refs(item, document, depth + 1) for item in value]

    if not isinstance(value, dict):
        return value

    if "$ref" in value:
        ref = value["$ref"]

        if not isinstance(ref, str) or not ref.startswith("#/"):
            raise ValueError(f"External or invalid reference is not supported: {ref}")

        reference_parts = ref[2:].split("/")
        target = document

        for part in reference_parts:
            part = part.replace("~1", "/").replace("~0", "~")

            if not isinstance(target, dict) or part not in target:
                raise ValueError(f"Unresolved reference: {ref}")

            target = target[part]

        resolved = resolve_refs(target, document, depth + 1)

        # Preserve sibling properties alongside the resolved reference.
        siblings = {key: item for key, item in value.items() if key != "$ref"}

        if siblings:
            if isinstance(resolved, dict):
                return {**resolved, **resolve_refs(siblings, document, depth + 1)}

            return {"allOf": [resolved, resolve_refs(siblings, document, depth + 1)]}

        return resolved

    return {key: resolve_refs(item, document, depth + 1) for key, item in value.items()}


def parse_openapi_document(document: dict) -> tuple[dict, list[OpenAPIOperation]]:

    if not isinstance(document, dict):
        raise ValueError("OpenAPI document must be a JSON/YAML object")

    version = document.get("openapi")

    if not isinstance(version, str) or not (
        version.startswith("3.0.") or version.startswith("3.1.")
    ):
        raise ValueError(
            "Only OpenAPI 3.0 and 3.1 specifications are currently supported"
        )

    info = document.get("info", {})
    paths = document.get("paths", {})

    if not isinstance(info, dict) or not isinstance(paths, dict):
        raise ValueError("Invalid OpenAPI info or paths structure")

    operations = []

    for path, path_item in paths.items():

        if not isinstance(path_item, dict):
            continue

        # Resolve parameters defined at path level.
        path_parameters = resolve_refs(path_item.get("parameters", []), document)

        for method, operation_data in path_item.items():

            if method.lower() not in SUPPORTED_METHODS:
                continue

            if not isinstance(operation_data, dict):
                continue

            operation = resolve_refs(operation_data, document)

            parameters = []

            all_parameters = path_parameters + operation.get("parameters", [])

            for parameter in all_parameters:

                parameters.append(
                    OpenAPIParameter(
                        name=parameter.get("name", ""),
                        location=parameter.get("in", "unknown"),
                        required=parameter.get("required", False),
                        description=parameter.get("description"),
                        schema_definition=parameter.get("schema", {}),
                    )
                )

            request_body = operation.get("requestBody")

            if request_body:
                request_body = resolve_refs(request_body, document)

            operations.append(
                OpenAPIOperation(
                    operation_id=operation.get("operationId"),
                    method=method.upper(),
                    path=path,
                    summary=operation.get("summary"),
                    description=operation.get("description"),
                    parameters=parameters,
                    request_body=request_body,
                    responses=resolve_refs(operation.get("responses", {}), document),
                    security=operation.get("security", document.get("security", [])),
                )
            )

    metadata = {
        "title": info.get("title", "Untitled API"),
        "version": info.get("version", "Unknown"),
        "openapi_version": version,
    }

    return metadata, operations


def load_openapi_file(file_content: bytes) -> dict:

    try:
        content = file_content.decode("utf-8-sig")
        document = yaml.safe_load(content)

    except (UnicodeDecodeError, yaml.YAMLError) as error:
        raise ValueError(f"Unable to parse OpenAPI file: {str(error)}") from error

    if not isinstance(document, dict):
        raise ValueError("The uploaded file must contain a valid YAML or JSON object")

    return document
