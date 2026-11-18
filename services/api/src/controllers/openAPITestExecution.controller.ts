import type { Response } from "express";
import type { AuthenticatedRequest } from "../middleware/authenticate.js";

import { pool } from "../config/database.js";
import { openAPITestExecutionSchema } from "../validators/openapiTestExecution.validator.js";
import { mapOpenAPITestCases } from "../services/testCaseMapper.service.js";
import { executeTestBatch } from "../services/testBatchExecution.service.js";
import { persistOpenAPITestRun } from "../repositories/testExecution.repository.js";

export async function executeOpenAPITests(
  req: AuthenticatedRequest,
  res: Response,
): Promise<void> {
  if (!req.userId) {
    res.status(401).json({
      success: false,
      message: "Authentication required",
    });
    return;
  }

  // Step 1: Validate incoming request.
  const validation = openAPITestExecutionSchema.safeParse(req.body);

  if (!validation.success) {
    res.status(400).json({
      success: false,
      message: "Invalid OpenAPI test execution request",
      errors: validation.error.flatten(),
    });
    return;
  }

  const { serverUrl, operation, testCases } = validation.data;

  // Step 2: Map generated cases into execution inputs.
  let executionInputs;

  try {
    executionInputs = mapOpenAPITestCases(serverUrl, operation, testCases);
  } catch (error) {
    res.status(400).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Failed to map generated test cases",
    });
    return;
  }

  // Step 3: Execute and persist the test batch.
  try {
    const result = await executeTestBatch(executionInputs);

    const savedRun = await persistOpenAPITestRun(pool, {
      userId: req.userId,
      serverUrl,
      operation: {
        operation_id: operation.operation_id,
        method: operation.method,
        path: operation.path,
      },
      testCases,
      results: result.results.map((item) => ({
        name: item.name,
        status: item.status,
        expectedStatusCodes: item.expectedStatusCodes,
        actualStatusCode: item.actualStatusCode ?? null,
        responseHeaders: item.responseHeaders ?? null,
        responseBody: item.responseBody ?? null,
        durationMs: item.durationMs ?? null,
        error: item.error ?? null,
      })),
    });

    res.status(200).json({
      success: true,
      message: "OpenAPI test execution completed and saved",
      runId: savedRun.runId,
      result,
    });
  } catch (error) {
    console.error("OpenAPI test execution/persistence error:", error);

    res.status(500).json({
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "OpenAPI test execution or persistence failed",
    });
  }
}
