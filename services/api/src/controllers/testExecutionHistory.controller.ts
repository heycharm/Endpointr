import type { Request, Response } from "express";
import type { Pool } from "pg";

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
    // GET: Retrieve paginated execution history.
    async getHistory(req: Request, res: Response): Promise<void> {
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
        const result = await getExecutionHistory(pool, validation.data);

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

    // GET: Retrieve one execution with its individual results.
    async getHistoryById(req: Request, res: Response): Promise<void> {
      const validation = runIdSchema.safeParse(req.params.runId);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid execution run ID",
        });
        return;
      }

      try {
        const result = await getExecutionById(pool, validation.data);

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

    // DELETE: Delete an execution and its associated results.
    async deleteHistory(req: Request, res: Response): Promise<void> {
      const validation = runIdSchema.safeParse(req.params.runId);

      if (!validation.success) {
        res.status(400).json({
          success: false,
          message: "Invalid execution run ID",
        });
        return;
      }

      try {
        const deleted = await deleteExecutionById(pool, validation.data);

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
