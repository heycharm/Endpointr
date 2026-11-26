import type { Response } from "express";
import type { Pool } from "pg";

import type { AuthenticatedRequest } from "../middleware/authenticate.js";
import { testExecutionSchema } from "../validators/testExecution.validator.js";
import { executeTestCase } from "../services/testExecution.service.js";
import { persistSingleTestRun } from "../repositories/testExecution.repository.js";

export function createTestExecutionController(pool: Pool) {
  return {
    async runTestExecution(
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

      const validation = testExecutionSchema.safeParse(req.body);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid test execution input",
          errors: validation.error.flatten(),
        });
        return;
      }

      try {
        const input = validation.data;
        const result = await executeTestCase(input);

        let serverUrl = input.url;
        let operationPath = input.url;

        try {
          const parsedUrl = new URL(input.url);
          serverUrl = parsedUrl.origin;
          operationPath = `${parsedUrl.pathname}${parsedUrl.search}`;
        } catch {
          // Preserve the original URL if it cannot be parsed.
        }

        const persistence = await persistSingleTestRun(pool, {
          userId,
          serverUrl,
          operation: {
            method: input.method,
            path: operationPath,
          },
          testCase: input as unknown as Record<string, unknown>,
          result,
        });

        res.status(200).json({
          success: true,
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
        console.error("Test execution error:", error);

        res.status(500).json({
          success: false,
          message: "Unable to execute and save test execution",
          error:
            error instanceof Error ? error.message : "Unexpected server error",
        });
      }
    },
  };
}
