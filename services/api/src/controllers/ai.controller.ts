import type { Response } from "express";
import type { Pool } from "pg";

import type { AuthenticatedRequest } from "../middleware/authenticate.js";

import { analyzeExecutionFailure } from "../services/ai/failureAnalysis.service.js";

import {
  analyzeExecutionParamsSchema,
  analyzeTestResultParamsSchema,
} from "../validators/ai.validator.js";

export function createAIController(pool: Pool) {
  async function handleAnalysis(
    req: AuthenticatedRequest,
    res: Response,
    resultId?: string,
  ): Promise<void> {
    const userId = req.userId;

    if (!userId) {
      res.status(401).json({
        success: false,
        message: "Authentication required",
      });
      return;
    }

   const normalizedResultId = Array.isArray(resultId) ? resultId[0] : resultId;

   const params = normalizedResultId
     ? analyzeTestResultParamsSchema.safeParse({
         runId: req.params.runId,
         resultId: normalizedResultId,
       })
     : analyzeExecutionParamsSchema.safeParse({
         runId: req.params.runId,
       });

    if (!params.success) {
      res.status(400).json({
        success: false,
        message: "Invalid execution or test result ID",
        errors: params.error.flatten(),
      });
      return;
    }

    try {
  const analysis = await analyzeExecutionFailure(
    pool,
    userId,
    params.data.runId,
    normalizedResultId,
  );

      res.status(200).json({
        success: true,
        message: "Failure analysis completed successfully",
        result: analysis,
      });
    } catch (error) {
      console.error("AI failure analysis failed:", error);

      const errorMessage = error instanceof Error ? error.message : "";

      if (errorMessage === "Execution run not found.") {
        res.status(404).json({
          success: false,
          message: "Execution run not found",
        });
        return;
      }

      if (
        errorMessage === "No failed or errored tests available for analysis."
      ) {
        res.status(400).json({
          success: false,
          message: "No failed or errored tests available for analysis",
        });
        return;
      }

      res.status(502).json({
        success: false,
        message: "AI failure analysis could not be completed",
      });
    }
  }

  return {
    async analyzeExecution(
      req: AuthenticatedRequest,
      res: Response,
    ): Promise<void> {
      await handleAnalysis(req, res);
    },

    async analyzeTestResult(
      req: AuthenticatedRequest,
      res: Response,
    ): Promise<void> {
      const resultId = Array.isArray(req.params.resultId)
        ? req.params.resultId[0]
        : req.params.resultId;

      await handleAnalysis(req, res, resultId);
    },
  };
}
