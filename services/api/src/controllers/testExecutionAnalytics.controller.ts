import type { Request, Response } from "express";
import type { Pool } from "pg";

import {
  getExecutionOverview,
  getExecutionTrends,
  getFailureDistribution,
} from "../repositories/testExecutionAnalytics.repository.js";

import { executionTrendsQuerySchema } from "../validators/testExecutionAnalytics.validator.js";

export function createTestExecutionAnalyticsController(pool: Pool) {
  return {
    async getOverview(_req: Request, res: Response): Promise<void> {
      try {
        const result = await getExecutionOverview(pool);

        res.status(200).json({
          success: true,
          message: "Execution analytics retrieved successfully",
          result,
        });
      } catch {
        res.status(500).json({
          success: false,
          message: "Failed to retrieve execution analytics",
        });
      }
    },

    async getTrends(req: Request, res: Response): Promise<void> {
      const validation = executionTrendsQuerySchema.safeParse(req.query);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid trend filters",
          errors: validation.error.flatten(),
        });
        return;
      }

      try {
        const result = await getExecutionTrends(pool, validation.data.days);

        res.status(200).json({
          success: true,
          message: "Execution trends retrieved successfully",
          result,
        });
      } catch {
        res.status(500).json({
          success: false,
          message: "Failed to retrieve execution trends",
        });
      }
    },

    async getFailureDistribution(_req: Request, res: Response): Promise<void> {
      try {
        const result = await getFailureDistribution(pool);

        res.status(200).json({
          success: true,
          message: "Failure distribution retrieved successfully",
          result,
        });
      } catch {
        res.status(500).json({
          success: false,
          message: "Failed to retrieve failure distribution",
        });
      }
    },
  };
}
