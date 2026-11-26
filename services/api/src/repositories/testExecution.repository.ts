import type { Pool, PoolClient } from "pg";

export interface ExecutionOperation {
  operation_id?: string | null;
  method: string;
  path: string;
}

export interface ExecutionTestResult {
  name: string;
  status: "passed" | "failed" | "error";
  expectedStatusCodes: number[];
  actualStatusCode: number | null;
  responseHeaders: Record<string, unknown> | null;
  responseBody: unknown;
  durationMs: number | null;
  error: string | null;
}

export interface PersistOpenAPITestRunInput {
  userId: string;
  serverUrl: string;
  operation: ExecutionOperation;
  testCases: Record<string, unknown>[];
  results: ExecutionTestResult[];
}

function toJson(value: unknown): string | null {
  if (value === undefined || value === null) {
    return null;
  }

  return JSON.stringify(value);
}

export async function persistOpenAPITestRun(
  pool: Pool,
  input: PersistOpenAPITestRunInput,
): Promise<{
  runId: string;
  total: number;
  passed: number;
  failed: number;
  errors: number;
  passRate: number;
}> {
  if (input.testCases.length !== input.results.length) {
    throw new Error("Test case count does not match execution result count");
  }

  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    const total = input.results.length;
    const passed = input.results.filter(
      (result) => result.status === "passed",
    ).length;
    const failed = input.results.filter(
      (result) => result.status === "failed",
    ).length;
    const errors = input.results.filter(
      (result) => result.status === "error",
    ).length;

    const passRate =
      total > 0 ? Number(((passed / total) * 100).toFixed(2)) : 0;

    const runResult = await client.query<{ id: string }>(
      `
       
INSERT INTO test_runs (
  user_id,
  suite_id,
  source_type,
  server_url,
  operation_id,
  operation_method,
  operation_path,
  status,
  total_tests,
  passed_tests,
  failed_tests,
  errors,
  pass_rate,
  started_at,
  completed_at
)
VALUES (
  $1,
  NULL,
  'openapi',
  $2,
  $3,
  $4,
  $5,
  'completed',
  $6,
  $7,
  $8,
  $9,
  $10,
  NOW(),
  NOW()
)
RETURNING id

      `,
      [
        input.userId,
        input.serverUrl,
        input.operation.operation_id ?? null,
        input.operation.method.toUpperCase(),
        input.operation.path,
        total,
        passed,
        failed,
        errors,
        passRate,
      ],
    );

    const runId = runResult.rows[0].id;

    for (let index = 0; index < input.results.length; index++) {
      const result = input.results[index];
      const testCase = input.testCases[index];

      await client.query(
        `
          INSERT INTO test_run_results (
            run_id,
            test_case_name,
            category,
            description,
            status,
            expected_status_codes,
            actual_status_code,
            test_case,
            response_headers,
            response_body,
            duration_ms,
            error
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8::jsonb, $9::jsonb, $10::jsonb, $11, $12
          )
        `,
        [
          runId,
          result.name,
          typeof testCase.category === "string" ? testCase.category : null,
          typeof testCase.description === "string"
            ? testCase.description
            : null,
          result.status,
          result.expectedStatusCodes,
          result.actualStatusCode,
          JSON.stringify(testCase),
          toJson(result.responseHeaders),
          toJson(result.responseBody),
          result.durationMs,
          result.error,
        ],
      );
    }

    await client.query("COMMIT");

    return {
      runId,
      total,
      passed,
      failed,
      errors,
      passRate,
    };
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Transaction rollback failed:", rollbackError);
    }

    throw error;
  } finally {
    client.release();
  }
}

export interface PersistSingleTestRunInput {
  userId: string;
  serverUrl: string;
  operation: ExecutionOperation;
  testCase: Record<string, unknown>;
  result: ExecutionTestResult;
}

export async function persistSingleTestRun(
  pool: Pool,
  input: PersistSingleTestRunInput,
): Promise<{
  runId: string;
  total: number;
  passed: number;
  failed: number;
  errors: number;
  passRate: number;
}> {
  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    const total = 1;
    const passed = input.result.status === "passed" ? 1 : 0;
    const failed = input.result.status === "failed" ? 1 : 0;
    const errors = input.result.status === "error" ? 1 : 0;

    const passRate = Number(((passed / total) * 100).toFixed(2));

    const runResult = await client.query<{ id: string }>(
      `
        INSERT INTO test_runs (
          user_id,
          suite_id,
          source_type,
          server_url,
          operation_id,
          operation_method,
          operation_path,
          status,
          total_tests,
          passed_tests,
          failed_tests,
          errors,
          pass_rate,
          started_at,
          completed_at
        )
        VALUES (
          $1,
          NULL,
          'single',
          $2,
          $3,
          $4,
          $5,
          'completed',
          $6,
          $7,
          $8,
          $9,
          $10,
          NOW(),
          NOW()
        )
        RETURNING id
      `,
      [
        input.userId,
        input.serverUrl,
        input.operation.operation_id ?? null,
        input.operation.method.toUpperCase(),
        input.operation.path,
        total,
        passed,
        failed,
        errors,
        passRate,
      ],
    );

    const runId = runResult.rows[0].id;

    await client.query(
      `
        INSERT INTO test_run_results (
          run_id,
          test_case_name,
          category,
          description,
          status,
          expected_status_codes,
          actual_status_code,
          test_case,
          response_headers,
          response_body,
          duration_ms,
          error
        )
        VALUES (
          $1, $2, $3, $4, $5, $6, $7,
          $8::jsonb, $9::jsonb, $10::jsonb, $11, $12
        )
      `,
      [
        runId,
        input.result.name,
        typeof input.testCase.category === "string"
          ? input.testCase.category
          : null,
        typeof input.testCase.description === "string"
          ? input.testCase.description
          : null,
        input.result.status,
        input.result.expectedStatusCodes,
        input.result.actualStatusCode,
        JSON.stringify(input.testCase),
        toJson(input.result.responseHeaders),
        toJson(input.result.responseBody),
        input.result.durationMs,
        input.result.error,
      ],
    );

    await client.query("COMMIT");

    return {
      runId,
      total,
      passed,
      failed,
      errors,
      passRate,
    };
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Transaction rollback failed:", rollbackError);
    }

    throw error;
  } finally {
    client.release();
  }
}

export interface PersistBatchTestRunInput {
  userId: string;
  serverUrl: string;
  testCases: Record<string, unknown>[];
  results: ExecutionTestResult[];
}

export async function persistBatchTestRun(
  pool: Pool,
  input: PersistBatchTestRunInput,
): Promise<{
  runId: string;
  total: number;
  passed: number;
  failed: number;
  errors: number;
  passRate: number;
}> {
  if (input.testCases.length !== input.results.length) {
    throw new Error("Test case count does not match execution result count");
  }

  const client: PoolClient = await pool.connect();

  try {
    await client.query("BEGIN");

    const total = input.results.length;

    const passed = input.results.filter(
      (result) => result.status === "passed",
    ).length;

    const failed = input.results.filter(
      (result) => result.status === "failed",
    ).length;

    const errors = input.results.filter(
      (result) => result.status === "error",
    ).length;

    const passRate =
      total > 0 ? Number(((passed / total) * 100).toFixed(2)) : 0;

    const runResult = await client.query<{ id: string }>(
      `
        INSERT INTO test_runs (
          user_id,
          suite_id,
          source_type,
          server_url,
          operation_id,
          operation_method,
          operation_path,
          status,
          total_tests,
          passed_tests,
          failed_tests,
          errors,
          pass_rate,
          started_at,
          completed_at
        )
        VALUES (
          $1,
          NULL,
          'batch',
          $2,
          NULL,
          'BATCH',
          '/batch',
          'completed',
          $3,
          $4,
          $5,
          $6,
          $7,
          NOW(),
          NOW()
        )
        RETURNING id
      `,
      [input.userId, input.serverUrl, total, passed, failed, errors, passRate],
    );

    const runId = runResult.rows[0].id;

    for (let index = 0; index < input.results.length; index++) {
      const result = input.results[index];
      const testCase = input.testCases[index];

      await client.query(
        `
          INSERT INTO test_run_results (
            run_id,
            test_case_name,
            category,
            description,
            status,
            expected_status_codes,
            actual_status_code,
            test_case,
            response_headers,
            response_body,
            duration_ms,
            error
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            $8::jsonb, $9::jsonb, $10::jsonb, $11, $12
          )
        `,
        [
          runId,
          result.name,
          typeof testCase.category === "string" ? testCase.category : null,
          typeof testCase.description === "string"
            ? testCase.description
            : null,
          result.status,
          result.expectedStatusCodes,
          result.actualStatusCode,
          JSON.stringify(testCase),
          toJson(result.responseHeaders),
          toJson(result.responseBody),
          result.durationMs,
          result.error,
        ],
      );
    }

    await client.query("COMMIT");

    return {
      runId,
      total,
      passed,
      failed,
      errors,
      passRate,
    };
  } catch (error) {
    try {
      await client.query("ROLLBACK");
    } catch (rollbackError) {
      console.error("Batch transaction rollback failed:", rollbackError);
    }

    throw error;
  } finally {
    client.release();
  }
}