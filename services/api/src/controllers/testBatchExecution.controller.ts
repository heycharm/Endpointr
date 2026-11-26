import type { Response } from "express";
import type { Pool } from "pg";

import type { AuthenticatedRequest } from "../middleware/authenticate.js";
import { testBatchExecutionSchema } from "../validators/testBatchExecution.validator.js";
import { executeTestBatch } from "../services/testBatchExecution.service.js";
import { persistBatchTestRun } from "../repositories/testExecution.repository.js";

export function createTestBatchExecutionController(pool: Pool) {
  return {
    async runTestBatch(
      req: AuthenticatedRequest,
      res: Response,
    ): Promise<void> {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: "Unauthorized",
        });
        return;
      }

      const validation = testBatchExecutionSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid batch execution input",
          errors: validation.error.flatten(),
        });
        return;
      }

      try {
        const input = validation.data;

        // Execute all test cases
        const result = await executeTestBatch(input.testCases);

        // Extract the base URL from the first test case
        let serverUrl = input.testCases[0]?.url ?? "";

        try {
          serverUrl = new URL(serverUrl).origin;
        } catch {
          // Keep the original URL if parsing fails
        }

        // Persist the batch execution and its individual results
        const persistence = await persistBatchTestRun(pool, {
          userId,
          serverUrl,
          testCases: input.testCases as unknown as Record<string, unknown>[],
          results: result.results,
        });

        res.status(200).json({
          success: true,
          message: "Batch execution completed",
          runId: persistence.runId,
          analytics: {
            total: persistence.total,
            passed: persistence.passed,
            failed: persistence.failed,
            errors: persistence.errors,
            passRate: persistence.passRate,
          },
          result,
        });
      } catch (error) {
        console.error("Batch execution error:", error);

        res.status(500).json({
          success: false,
          message: "Unable to execute and save test batch",
          error:
            error instanceof Error ? error.message : "Unexpected server error",
        });
      }
    },
  };
}
