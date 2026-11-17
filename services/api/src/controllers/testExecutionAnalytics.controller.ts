import type { Request, Response } from "express";
import type { Pool } from "pg";

import { executionAnalyticsQuerySchema } from "../validators/testExecutionAnalytics.validator.js";

import {
  getExecutionOverview,
  getExecutionTrends,
  getFailureDistribution,
} from "../repositories/testExecutionAnalytics.repository.js";

export function createTestExecutionAnalyticsController(pool: Pool) {
  return {
    async getOverview(_req: Request, res: Response): Promise<void> {
      try {
        const result = await getExecutionOverview(pool);

        res.status(200).json({
          success: true,
          message: "Analytics overview retrieved successfully",
          data: result,
        });
      } catch (error) {
        console.error("Analytics overview error:", error);

        res.status(500).json({
          success: false,
          message: "Failed to retrieve analytics overview",
        });
      }
    },

    async getTrends(req: Request, res: Response): Promise<void> {
      const validation = executionAnalyticsQuerySchema.safeParse(req.query);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid analytics query",
          errors: validation.error.flatten(),
        });
        return;
      }

      try {
        const result = await getExecutionTrends(pool, validation.data.days);

        res.status(200).json({
          success: true,
          message: "Execution trends retrieved successfully",
          days: validation.data.days,
          data: result,
        });
      } catch (error) {
        console.error("Analytics trends error:", error);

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
          data: result,
        });
      } catch (error) {
        console.error("Failure distribution error:", error);

        res.status(500).json({
          success: false,
          message: "Failed to retrieve failure distribution",
        });
      }
    },
  };
}
