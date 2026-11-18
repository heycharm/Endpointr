import type { Response } from "express";
import type { Pool } from "pg";

import type { AuthenticatedRequest } from "../middleware/authenticate.js";

import {
  testExecutionHistoryQuerySchema,
  runIdSchema,
} from "../validators/testExecutionHistory.validator.js";

import {
  getExecutionHistory,
  getExecutionById,
  deleteExecutionById,
} from "../repositories/testExecutionHistory.repository.js";

export function createTestExecutionHistoryController(pool: Pool) {
  return {
    async getHistory(req: AuthenticatedRequest, res: Response): Promise<void> {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: "Authentication required",
        });
        return;
      }

      const validation = testExecutionHistoryQuerySchema.safeParse(req.query);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid history filters",
          errors: validation.error.flatten(),
        });
        return;
      }

      try {
        const result = await getExecutionHistory(pool, userId, validation.data);

        res.status(200).json({
          success: true,
          message: "Execution history retrieved successfully",
          ...result,
        });
      } catch {
        res.status(500).json({
          success: false,
          message: "Failed to retrieve execution history",
        });
      }
    },

    async getHistoryById(
      req: AuthenticatedRequest,
      res: Response,
    ): Promise<void> {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: "Authentication required",
        });
        return;
      }

      const validation = runIdSchema.safeParse(req.params.runId);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid execution run ID",
        });
        return;
      }

      try {
        const result = await getExecutionById(pool, userId, validation.data);

        if (!result) {
          res.status(404).json({
            success: false,
            message: "Execution run not found",
          });
          return;
        }

        res.status(200).json({
          success: true,
          message: "Execution details retrieved successfully",
          result,
        });
      } catch {
        res.status(500).json({
          success: false,
          message: "Failed to retrieve execution details",
        });
      }
    },

    async deleteHistory(
      req: AuthenticatedRequest,
      res: Response,
    ): Promise<void> {
      const userId = req.userId;

      if (!userId) {
        res.status(401).json({
          success: false,
          message: "Authentication required",
        });
        return;
      }

      const validation = runIdSchema.safeParse(req.params.runId);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid execution run ID",
        });
        return;
      }

      try {
        const deleted = await deleteExecutionById(
          pool,
          userId,
          validation.data,
        );

        if (!deleted) {
          res.status(404).json({
            success: false,
            message: "Execution run not found",
          });
          return;
        }

        res.status(200).json({
          success: true,
          message: "Execution history deleted successfully",
        });
      } catch {
        res.status(500).json({
          success: false,
          message: "Failed to delete execution history",
        });
      }
    },
  };
}
