import type { Pool } from "pg";
import { getExecutionById } from "../../repositories/testExecutionHistory.repository.js";

type DataRecord = Record<string, unknown>;

export interface AIExecutionContext {
    
  execution: {
    id: string;
    sourceType: unknown;
    serverUrl: unknown;
    operationMethod: unknown;
    operationPath: unknown;
    status: unknown;
    totalTests: unknown;
    passedTests: unknown;
    failedTests: unknown;
    errors: unknown;
    startedAt: unknown;
    completedAt: unknown;
  };
  failedTests: Array<{
    id: string;
    name: unknown;
    category: unknown;
    description: unknown;
    status: unknown;
    expectedStatusCodes: unknown;
    actualStatusCode: unknown;
    request: unknown;
    responseHeaders: unknown;
    responseBody: unknown;
    durationMs: unknown;
    error: unknown;
  }>;
  totalFailedTests: number;
}
interface ExecutionTestResult {
  id: string;
  test_case_name: string;
  category: string | null;
  description: string | null;
  status: "passed" | "failed" | "error";
  expected_status_codes: number[];
  actual_status_code: number | null;
  test_case: Record<string, unknown> | null;
  response_headers: Record<string, unknown> | null;
  response_body: unknown;
  duration_ms: number | null;
  error: string | null;
}
const MAX_REQUEST_SIZE = 8_000;
const MAX_RESPONSE_SIZE = 12_000;
const MAX_STRING_LENGTH = 8_000;
const MAX_NESTING_DEPTH = 12;

const SENSITIVE_KEY_PATTERN =
  /authorization|cookie|token|secret|password|api[_-]?key|client[_-]?secret|access[_-]?key|refresh[_-]?token/i;

function isRecord(value: unknown): value is DataRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    !(value instanceof Date)
  );
}

function truncateString(value: string, maxLength: number): string {
  if (value.length <= maxLength) {
    return value;
  }

  return `${value.slice(0, maxLength)}...[TRUNCATED]`;
}

function sanitizeUrl(value: string): string {
  try {
    const url = new URL(value);

    url.username = "";
    url.password = "";

    for (const key of url.searchParams.keys()) {
      if (SENSITIVE_KEY_PATTERN.test(key)) {
        url.searchParams.set(key, "[REDACTED]");
      }
    }

    return url.toString();
  } catch {
    return truncateString(value, MAX_STRING_LENGTH);
  }
}

function sanitizeValue(
  value: unknown,
  depth = 0,
  seen = new WeakSet<object>(),
): unknown {
  if (value === null || value === undefined) {
    return value;
  }

  if (typeof value === "string") {
    return truncateString(value, MAX_STRING_LENGTH);
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (typeof value === "bigint") {
    return value.toString();
  }

  if (typeof value !== "object") {
    return String(value);
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (depth >= MAX_NESTING_DEPTH) {
    return "[MAX_DEPTH_REACHED]";
  }

  if (seen.has(value)) {
    return "[CIRCULAR_REFERENCE]";
  }

  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => sanitizeValue(item, depth + 1, seen));
  }

  const sanitized: DataRecord = {};

  for (const [key, item] of Object.entries(value)) {
    if (SENSITIVE_KEY_PATTERN.test(key)) {
      sanitized[key] = "[REDACTED]";
      continue;
    }

    if (typeof item === "string" && /^(url|uri|endpoint)$/i.test(key)) {
      sanitized[key] = sanitizeUrl(item);
      continue;
    }

    sanitized[key] = sanitizeValue(item, depth + 1, seen);
  }

  return sanitized;
}

function sanitizePayload(value: unknown, maxSize: number): unknown {
  const sanitized = sanitizeValue(value);

  let serialized: string;

  try {
    serialized = JSON.stringify(sanitized) ?? "null";
  } catch {
    return "[UNSERIALIZABLE_PAYLOAD]";
  }

  if (serialized.length <= maxSize) {
    return sanitized;
  }

  return `${serialized.slice(0, maxSize)}...[PAYLOAD_TRUNCATED]`;
}

function asRecord(value: unknown): DataRecord {
  return isRecord(value) ? value : {};
}

export async function buildExecutionContext(
  pool: Pool,
  userId: string,
  runId: string,
  resultId?: string,
): Promise<AIExecutionContext | null> {
  if (!userId.trim()) {
    throw new Error("Authenticated user ID is required.");
  }

  if (!runId.trim()) {
    throw new Error("Execution run ID is required.");
  }

  const run = await getExecutionById(pool, userId, runId);

  if (!run) {
    return null;
  }

  const runData = run as DataRecord;
  const allResults = Array.isArray(run.results) ? run.results : [];

const results = (
  Array.isArray(run.results) ? run.results : []
) as ExecutionTestResult[];

let failedResults = results.filter(
  (result: ExecutionTestResult) =>
    result.status === "failed" || result.status === "error",
);

if (resultId) {
  const selectedResult = results.find(
    (result: ExecutionTestResult) => String(result.id) === resultId,
  );

  if (!selectedResult) {
    throw new Error("Test result not found in the specified execution.");
  }

  if (selectedResult.status !== "failed" && selectedResult.status !== "error") {
    throw new Error("Only failed or errored test results can be analyzed.");
  }

  failedResults = [selectedResult];
}

  return {
    execution: {
      id: String(runData.id),
      sourceType: runData.source_type,
      serverUrl: sanitizeUrl(String(runData.server_url ?? "")),
      operationMethod: runData.operation_method,
      operationPath: runData.operation_path,
      status: runData.status,
      totalTests: runData.total_tests,
      passedTests: runData.passed_tests,
      failedTests: runData.failed_tests,
      errors: runData.errors,
      startedAt: runData.started_at,
      completedAt: runData.completed_at,
    },

    failedTests: failedResults.map((result) => ({
      id: String(result.id),
      name: result.test_case_name,
      category: result.category,
      description: result.description,
      status: result.status,
      expectedStatusCodes: result.expected_status_codes,
      actualStatusCode: result.actual_status_code,

      request: sanitizePayload(result.test_case, MAX_REQUEST_SIZE),

      responseHeaders: sanitizeValue(result.response_headers),

      responseBody: sanitizePayload(result.response_body, MAX_RESPONSE_SIZE),

      durationMs: result.duration_ms,
      error: sanitizeValue(result.error),
    })),

    totalFailedTests: failedResults.length,
  };
}
